import './App.css';
import {useState} from 'react';
import {BlobServiceClient, ContainerClient} from "@azure/storage-blob";


function App() {
    //BACKEND
    const [file, setFile] = useState(null); //objekt
    const [uploading, setUploading] = useState(false); //boolean
    const [message, setMessage] = useState(''); //zeichenkette

    const sasUrl = "https://reactblobuploader.blob.core.windows.net/uploads?sp=r&st=2025-10-01T09:28:23Z&se=2025-10-01T17:43:23Z&sv=2024-11-04&sr=c&sig=AojiKt%2FiA4%2FoToJtwJhLTawHm29YQAuAozc29J3ix%2Fc%3D"
    const containerName = "uploads"

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if(selectedFile) { //Defence Programming
            setFile(selectedFile);
            setMessage(`Selected: ${selectedFile}`); //text-interpolation
        }
    }

    // ASI = Automatic Semicolon Insertion
    const uploadFile = async () => {
        if(!file){
            setMessage("No file uploaded");
            return // dont do anything
        }

        setUploading(true);
        setMessage("Uploading...");

        try{
            //connect to azure with SAS URL
            const blobServiceClient = new BlobServiceClient(sasUrl);
            const containerClient = blobServiceClient.getContainerClient(containerName);

            // Create unique blob name
            const blobName = `${Date.now()}-${file.name}`
            const blockBlobClient = containerClient.getBlockBlobClient(blobName);

        //     UPLOAD!
            await blockBlobClient.uploadData(file,{
                blobHTTPHeaders: {blobContentType: file.type},
            })

            setMessage(`✅ Uploaded successfully uploaded ${file.name}`);
            setFile(null)

        }catch(err){
            console.error('Upload ERROR!', err)
            setMessage(`❌ Failed: ${err.message}`);
        }finally {
          setUploading(false);
        }

    }

    //UI
    return (<div className="App">
        <header className="App-Header">
            <h1>☁️ Azure Blob Storage Uploader</h1>
            <p>Dateien in die Cloud hochladen mit React & Azure</p>
        </header>
        <main className="App-main">
            <div className="upload-section">
                <input
                    type="file"
                    disabled={false}
                />
                <button
                    disabled={true}
                >
                    {false ? '⏳ Uploading...' : '📤 Upload to Azure'}
                </button>
            </div>
            {true && (<div style={{marginTop: '20px', fontSize: '18px'}}>
                Wähle eine Datei aus
            </div>)}
        </main>
    </div>)
}

export default App;