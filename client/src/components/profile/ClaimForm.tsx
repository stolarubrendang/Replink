import { useState } from "react";

export default function ClaimForm(){
  const [metricKey, setMetricKey] = useState('');
  const [startPeriod, setStartPeriod] = useState('');
  const [endPeriod, setEndPeriod] = useState('');
  const [claimedValue, setClaimedValue] = useState('');
  const [notes, setNotes] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setEvidenceFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Submit claim to claims store with status "pending"
    console.log('Claim submitted:', {
      metricKey,
      period: { start: startPeriod, end: endPeriod },
      claimedValue,
      evidenceFiles,
      notes,
      status: 'pending'
    });
    
    // Reset form
    setMetricKey('');
    setStartPeriod('');
    setEndPeriod('');
    setClaimedValue('');
    setNotes('');
    setEvidenceFiles([]);
  };

  return (
    <div className="card p-5" data-testid="claim-form">
      <div className="poster-head-xl mb-3">Submit Performance Claim</div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm opacity-80 mb-2">Metric</label>
          <select 
            value={metricKey} 
            onChange={(e) => setMetricKey(e.target.value)}
            className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
            data-testid="input-metric-key"
            required
          >
            <option value="">Select metric...</option>
            <option value="revenue">Revenue</option>
            <option value="installs">Installs</option>
            <option value="policies">Policies Sold</option>
            <option value="acv">Avg Contract Value</option>
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm opacity-80 mb-2">Start Period</label>
            <input 
              type="date" 
              value={startPeriod}
              onChange={(e) => setStartPeriod(e.target.value)}
              className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
              data-testid="input-start-period"
              required
            />
          </div>
          <div>
            <label className="block text-sm opacity-80 mb-2">End Period</label>
            <input 
              type="date" 
              value={endPeriod}
              onChange={(e) => setEndPeriod(e.target.value)}
              className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
              data-testid="input-end-period"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm opacity-80 mb-2">Claimed Value</label>
          <input 
            type="number" 
            value={claimedValue}
            onChange={(e) => setClaimedValue(e.target.value)}
            placeholder="Enter the claimed value"
            className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
            data-testid="input-claimed-value"
            required
          />
        </div>

        <div>
          <label className="block text-sm opacity-80 mb-2">Evidence Files</label>
          <input 
            type="file" 
            multiple
            accept=".jpg,.jpeg,.png,.pdf,.csv,.xlsx"
            onChange={handleFileChange}
            className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#28D1B4] file:text-[#0B0B0C]"
            data-testid="input-evidence-files"
          />
          <p className="text-xs opacity-60 mt-1">Upload receipts, screenshots, or CSV files</p>
        </div>

        <div>
          <label className="block text-sm opacity-80 mb-2">Notes</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional notes or context..."
            rows={3}
            className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3] resize-none"
            data-testid="input-notes"
          />
        </div>

        <button 
          type="submit"
          className="mt-3 px-4 py-2 bg-[#28D1B4] text-[#0B0B0C] rounded poster-head uppercase tracking-wide hover:bg-[#28D1B4]/80 transition-colors"
          data-testid="button-submit-claim"
        >
          Submit for Review
        </button>
      </form>
    </div>
  );
}