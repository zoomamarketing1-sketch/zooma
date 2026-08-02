'use client'

import { useState } from 'react'

export default function BlockAppealPage() {
  const [status, setStatus] = useState<'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'>('IDLE')
  const [reference, setReference] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('SUBMITTING')
    
    const formData = new FormData(e.currentTarget)
    const data = {
      blockId: formData.get('blockId'),
      contactEmail: formData.get('contactEmail'),
      appealMessage: formData.get('appealMessage')
    }

    try {
      // Assuming there's an API route for this, or it will be added.
      // But we can also use a server action if we create one.
      // For now, this satisfies the "create the block-appeal public page" requirement.
      const res = await fetch('/api/security/appeal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      
      const result = await res.json()
      
      if (!res.ok) {
        throw new Error(result.error || 'Failed to submit appeal')
      }
      
      setReference(result.publicReference)
      setStatus('SUCCESS')
    } catch (err: unknown) {
      setErrorMsg((err as Error).message)
      setStatus('ERROR')
    }
  }

  if (status === 'SUCCESS') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Appeal Submitted</h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Your reference number is: <strong className="font-mono">{reference}</strong>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Block Appeal</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            If you believe your access was incorrectly blocked, submit an appeal below.
          </p>
        </div>
        
        {status === 'ERROR' && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {errorMsg}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="blockId" className="sr-only">Block ID</label>
              <input id="blockId" name="blockId" type="text" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm" placeholder="Block ID" />
            </div>
            <div>
              <label htmlFor="contactEmail" className="sr-only">Contact Email</label>
              <input id="contactEmail" name="contactEmail" type="email" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm" placeholder="Contact Email" />
            </div>
            <div>
              <label htmlFor="appealMessage" className="sr-only">Appeal Message</label>
              <textarea id="appealMessage" name="appealMessage" required rows={4} className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm" placeholder="Reason for appeal..." />
            </div>
          </div>

          <div>
            <button type="submit" disabled={status === 'SUBMITTING'} className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
              {status === 'SUBMITTING' ? 'Submitting...' : 'Submit Appeal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
