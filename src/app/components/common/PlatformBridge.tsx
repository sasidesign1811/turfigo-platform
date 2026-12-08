import { useEffect, useRef } from 'react'
import { hourOf, toPlatformCourt, useTurfigoStore } from '../../context/TurfigoStore'
import * as platform from '../../platform/store'
import { parseSlotString, slotLabel } from '../../platform/utils'

/**
 * Connects the turf (owner) app to the Turfigo platform. Renders nothing.
 * Mounted only while an owner is signed in to the dashboard, so the Master console and the
 * customer app never write to the owner's local data.
 *
 *  owner → platform  keeps linked listings in step with the owner's grounds, and blocks slots the
 *                    turf sold itself (counter / phone / public link) so players can't double-book
 *  platform → owner  customer-app bookings appear on the owner's calendar; cancellations flow both ways
 */
export const PlatformBridge = () => {
  const { locations, bookings, addBooking, cancelBooking } = useTurfigoStore()
  const platformState = platform.usePlatform()
  const importing = useRef(new Set<string>())

  useEffect(() => {
    for (const loc of locations) {
      const turf = platform.getState().turfs.find(t => t.locationId === loc.id)
      if (!turf) continue
      const courts = (loc.courts || []).filter(c => c.status === 'Active').map(toPlatformCourt)
      platform.syncOwnerLocation(loc.id, {
        name: loc.name,
        address: loc.address,
        courts,
        sports: Array.from(new Set(courts.map(c => c.sport))),
        amenities: loc.amenities,
        openHour: hourOf(loc.openTime, 6),
        closeHour: hourOf(loc.closeTime, 23),
        advancePerSlot: loc.tokenAdvanceAmount || 200,
      })
      const blocks: { courtName: string; date: string; hour: number }[] = []
      for (const b of bookings) {
        // Bookings that came from the platform (player app or your link) are already locked there; only your own counter sales need blocking
        if (b.status === 'cancelled' || b.bookedVia === 'customer_app' || b.notes?.startsWith('Booked on your booking link') || platformState.bookings.some(p => p.ownerBookingId === b.bookingId)) continue
        if ((b.locationId || 'loc-1') !== loc.id) continue
        for (const hour of parseSlotString(b.timeSlot || '')) blocks.push({ courtName: b.courtName, date: b.date, hour })
      }
      platform.setOwnerBlocks(turf.id, blocks)
    }
  }, [locations, bookings, platformState.turfs])

  useEffect(() => {
    for (const pb of platformState.bookings) {
      if (pb.source === 'owner_counter') continue
      const turf = platformState.turfs.find(t => t.id === pb.turfId)
      if (!turf?.locationId) continue
      const loc = locations.find(l => l.id === turf.locationId)
      if (!loc) continue

      if (!pb.ownerBookingId) {
        if (pb.status === 'cancelled' || importing.current.has(pb.id)) continue
        importing.current.add(pb.id)
        const created = addBooking({
          locationId: loc.id,
          locationName: loc.name,
          customerName: pb.customerName,
          customerPhone: pb.customerPhone,
          sport: pb.sport,
          courtName: pb.courtName,
          date: pb.date,
          timeSlot: pb.hours.map(slotLabel).join(', '),
          duration: 60 * pb.hours.length,
          amount: pb.amount,
          advancePaid: pb.onlinePaid,
          remainingBalance: pb.payAtVenue,
          paymentStatus: pb.payAtVenue === 0 ? 'paid' : 'partial',
          paymentMethod: 'Online',
          status: 'confirmed',
          bookedVia: pb.source === 'public_link' ? 'public_link' : 'customer_app',
          notes: pb.source === 'public_link' ? `Booked on your booking link (${pb.code})` : `Booked on the Turfigo app (${pb.code})`,
        })
        platform.markBookingImported(pb.id, created.bookingId)
      } else if (pb.status === 'cancelled' && pb.ownerBookingId !== 'seed') {
        const ob = bookings.find(b => b.bookingId === pb.ownerBookingId)
        if (ob && ob.status !== 'cancelled') cancelBooking(ob.id, 'Cancelled by player in the Turfigo app')
      }
    }
    // Owner cancelled an app booking → free the slot on the platform and refund the player
    for (const ob of bookings) {
      if ((ob.bookedVia !== 'customer_app' && ob.bookedVia !== 'public_link') || ob.status !== 'cancelled') continue
      const pb = platformState.bookings.find(p => p.ownerBookingId === ob.bookingId)
      if (pb && pb.status !== 'cancelled') platform.cancelBooking(pb.id, 'Turf owner', { fullRefund: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platformState.bookings, platformState.turfs, locations, bookings])

  return null
}
