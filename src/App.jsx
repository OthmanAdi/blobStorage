import { useState } from 'react'
import { BlobServiceClient } from '@azure/storage-blob'
import './App.css'

function App() {
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [message, setMessage] = useState('')

    // Azure config - SAS URL for browser
    const sasUrl = "https://reactblobuploader.blob.core.windows.net/?sv=2024-11-04&ss=bfqt&srt=sco&sp=rwdlacupiytfx&se=2025-10-01T15:57:38Z&st=2025-10-01T07:42:38Z&spr=https,http&sig=rxQQuX2q74tptU4CBHeZOCw7np9yCFtY6z9fwVK62UA%3D"
    const containerName = "uploads"

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]
        if (selectedFile) {
            setFile(selectedFile)
            setMessage(`Selected: ${selectedFile.name}`)
        }
    }

    const uploadFile = async () => {
        if (!file) {
            setMessage('❌ Select a file first!')
            return
        }

        setUploading(true)
        setMessage('⏳ Uploading...')

        try {
            // Connect to Azure with SAS URL
            const blobServiceClient = new BlobServiceClient(sasUrl)
            const containerClient = blobServiceClient.getContainerClient(containerName)

            // Create unique blob name
            const blobName = `${Date.now()}-${file.name}`
            const blockBlobClient = containerClient.getBlockBlobClient(blobName)

            // Upload!
            await blockBlobClient.uploadData(file, {
                blobHTTPHeaders: { blobContentType: file.type }
            })

            setMessage(`✅ SUCCESS! Uploaded: ${file.name}`)
            setFile(null)

        } catch (error) {
            console.error('Upload error:', error)
            setMessage(`❌ FAILED: ${error.message}`)
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="App">
            <header className="App-Header">
                <h1>☁️ Azure Blob Storage Uploader</h1>
                <p>Datein in die Cloud hochladen mit React & Azure</p>
            </header>

            <main className="App-main">
                <div className="upload-section">
                    <input
                        type="file"
                        onChange={handleFileChange}
                        disabled={uploading}
                    />
                    <button
                        onClick={uploadFile}
                        disabled={!file || uploading}
                    >
                        {uploading ? '⏳ Uploading...' : '📤 Upload to Azure'}
                    </button>
                </div>

                {message && <div style={{marginTop: '20px', fontSize: '18px'}}>{message}</div>}
            </main>
        </div>
    )
}

export default App
