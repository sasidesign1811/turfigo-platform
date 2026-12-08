import React from 'react'
import { Bookmark } from 'lucide-react'

export const SavedScreen: React.FC = () => {
  return (
    <div className="pb-20 p-6">
      <h2 className="text-2xl mb-6">Saved Turfs</h2>
      <div className="text-center py-12">
        <Bookmark size={64} className="mx-auto text-gray-300 mb-4" />
        <h3 className="text-xl text-gray-600 mb-2">No saved turfs</h3>
        <p className="text-gray-500">Save turfs to book them later</p>
      </div>
    </div>
  )
}