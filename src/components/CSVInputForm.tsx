import { useCallback, useMemo, useState } from "react"
import { useDropzone } from "react-dropzone"
import Papa from "papaparse"
import JSZip from "jszip"

import FormHeader from "./FormHeader"
import FormBody from "./FormBody"

// Keep the bulkiest grunt-y data out of the React state tree.
let csvData: unknown[] = []

const CSVInputForm = () => {
  const [linesPerFile, setLinesPerFile] = useState(1000)
  const [hasValidCSV, setHasValidCSV] = useState(false)
  const [loadedCSVLines, setLoadedCSVLines] = useState(-1)
  const [csvFileName, setCSVFileName] = useState("input.csv")
  const [CSVHasHeaders, setCSVHasHeaders] = useState(true)
  const [CSVHeaders, setCSVHeaders] = useState<string[]>([])

  const numberFiles = useMemo(
    () =>
      Math.floor(loadedCSVLines / linesPerFile) +
      (loadedCSVLines % linesPerFile > 0 ? 1 : 0),
    [loadedCSVLines, linesPerFile],
  )

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      acceptedFiles.forEach((file) => {
        try {
          const reader = new FileReader()

          // something went wrong, fail validation
          reader.onabort = () => setHasValidCSV(false)
          reader.onerror = () => setHasValidCSV(false)

          reader.onload = () => {
            // decode the file's ArrayBuffer as a UTF-8 string
            const stringified = new TextDecoder("utf-8").decode(
              reader.result as ArrayBuffer,
            )

            // try to parse it using the header config specified in-form
            const csvParseResult = Papa.parse(stringified, {
              header: CSVHasHeaders,
              dynamicTyping: true,
            })

            setLoadedCSVLines(csvParseResult.data.length)
            setHasValidCSV(true)
            setCSVFileName(file.name)

            csvData = [...csvParseResult.data]

            if (CSVHasHeaders) {
              setCSVHeaders(csvParseResult.meta.fields ?? [])
            }
          }

          // kick off the FileReader
          reader.readAsArrayBuffer(file)
        } catch (err) {
          setHasValidCSV(false)
          console.error("Error.", err)
        }
      })
    },
    [CSVHasHeaders],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  })

  const generateCSVArchive = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault()

    // pre-fill array of arrays for the CSVs we will generate
    const files: unknown[][] = [...new Array(numberFiles)].map(() => [])

    for (let i = 0; i < csvData.length; i++) {
      const fileIndex = ~~(i / linesPerFile)

      files[fileIndex].push(csvData[i])
    }

    const zipArchive = new JSZip()
    for (let f = 0; f < files.length; f++) {
      zipArchive.file(
        `${csvFileName}-chunk-${f + 1}.csv`,
        Papa.unparse(files[f]),
      )
    }

    // this 'dirty effect' will asynchronously create a binary blob holding a
    // zip representation of the split CSV chunks; we'll insert into the DOM a
    // blob link to download it, trigger that download, and then remove the handle
    // used in the next event loop tick
    const content = await zipArchive.generateAsync({ type: "blob" })
    const downloadLink = document.createElement("a")

    downloadLink.href = window.URL.createObjectURL(content)
    downloadLink.download = `split-${csvFileName}.zip`
    downloadLink.click()

    document.body.appendChild(downloadLink)

    setTimeout(() => {
      window.URL.revokeObjectURL(downloadLink.href)
      document.body.removeChild(downloadLink)
    }, 0)
  }

  const resetState = () => {
    window.location.reload()
  }

  return (
    <div className="my-4 px-4 max-w-5xl mx-auto">
      <div className="bg-white shadow px-4 py-5 rounded-lg sm:p-6">
        <div className="md:grid md:grid-cols-3 md:gap-6">
          <FormHeader />
          <FormBody
            linesPerFile={linesPerFile}
            setLinesPerFile={setLinesPerFile}
            CSVHasHeaders={CSVHasHeaders}
            setCSVHasHeaders={setCSVHasHeaders}
            CSVHeaders={CSVHeaders}
            loadedCSVLines={loadedCSVLines}
            hasValidCSV={hasValidCSV}
            numberFiles={numberFiles}
            csvFileName={csvFileName}
            getRootProps={getRootProps}
            getInputProps={getInputProps}
            isDragActive={isDragActive}
            resetState={resetState}
            generateCSVArchive={generateCSVArchive}
          />
        </div>
      </div>
    </div>
  )
}

export default CSVInputForm
