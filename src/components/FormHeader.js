import React from "react"

export default function FormHeader({ reset }) {
  return (
    <div className="md:col-span-1">
      <h3 className="text-lg mb-2 font-medium leading-6 text-gray-900">
        CsvSplit
      </h3>

      <hr />

      <p className="mt-2 text-sm text-gray-500">
        This form will allow to you submit a single CSV file and split it into N
        CSV files of your specified line limit
        and retrieve them in a ZIP archive.
      </p>
      <p className="mt-2 mb-2 text-sm text-gray-500">
        If headers are enabled,
        each CSV file will preserve the original CSV's header.
      </p>

      <hr />

      <p className="mt-2 font-bold text-sm text-gray-500">
        All parsing, splitting, and compression is done locally in the browser.
        Your processed files will NOT be uploaded to the internet.
      </p>
    </div>
  )
}
