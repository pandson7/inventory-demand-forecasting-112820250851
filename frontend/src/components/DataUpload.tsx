import React, { useState } from 'react';

interface DataUploadProps {
  apiBaseUrl: string;
  onDataUploaded: () => void;
}

const DataUpload: React.FC<DataUploadProps> = ({ apiBaseUrl, onDataUploaded }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [sampleData, setSampleData] = useState('');

  const generateSampleData = () => {
    const products = ['PHONE001', 'LAPTOP002', 'TABLET003', 'HEADPHONE004', 'SPEAKER005'];
    const categories = ['smartphones', 'laptops', 'tablets', 'audio', 'audio'];
    const sampleRows = [];
    
    // Generate 20 weeks of sample data
    for (let week = 0; week < 20; week++) {
      const date = new Date();
      date.setDate(date.getDate() - (week * 7));
      
      products.forEach((product, index) => {
        const baseQuantity = 10 + Math.floor(Math.random() * 20);
        const seasonalFactor = 1 + 0.3 * Math.sin((week / 52) * 2 * Math.PI);
        const quantity = Math.floor(baseQuantity * seasonalFactor);
        const price = 100 + Math.floor(Math.random() * 500);
        
        sampleRows.push(
          `${product},${date.toISOString().split('T')[0]},${quantity},${price},${categories[index]}`
        );
      });
    }
    
    const csvContent = 'product_id,date,quantity_sold,price,category\n' + sampleRows.join('\n');
    setSampleData(csvContent);
  };

  const downloadSampleData = () => {
    if (!sampleData) generateSampleData();
    
    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_sales_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    setFile(selectedFile || null);
    setMessage('');
  };

  const parseCSV = (csvText: string) => {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });
      return row;
    });
    
    return data;
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file to upload');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const fileText = await file.text();
      const salesData = parseCSV(fileText);

      const response = await fetch(`${apiBaseUrl}/sales-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sales_data: salesData }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(`Success: ${result.message}. Processed ${result.records_processed} records.`);
        setFile(null);
        onDataUploaded();
      } else {
        setMessage(`Error: ${result.error}`);
      }
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Upload failed'}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="data-upload">
      <h2>Upload Sales Data</h2>
      
      <div className="upload-section">
        <div className="file-format-info">
          <h3>Required CSV Format:</h3>
          <p>Your CSV file must contain the following columns:</p>
          <ul>
            <li><strong>product_id</strong> - Unique product identifier</li>
            <li><strong>date</strong> - Sale date (YYYY-MM-DD format)</li>
            <li><strong>quantity_sold</strong> - Number of units sold</li>
            <li><strong>price</strong> - Sale price per unit</li>
            <li><strong>category</strong> - Product category (optional)</li>
          </ul>
        </div>

        <div className="sample-data-section">
          <button onClick={downloadSampleData} className="sample-button">
            Download Sample Data
          </button>
          <p>Download sample data to see the expected format</p>
        </div>

        <div className="file-upload-section">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={uploading}
          />
          
          {file && (
            <div className="file-info">
              <p>Selected file: {file.name}</p>
              <p>Size: {(file.size / 1024).toFixed(2)} KB</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="upload-button"
          >
            {uploading ? 'Uploading...' : 'Upload Data'}
          </button>
        </div>

        {message && (
          <div className={`message ${message.startsWith('Success') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataUpload;
