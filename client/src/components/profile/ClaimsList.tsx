type Claim = {
  id: string;
  metricKey: string;
  period: { start: string; end: string };
  claimedValue: number;
  status: 'pending' | 'verified' | 'rejected';
  notes?: string;
  evidenceFiles: string[];
  submittedAt: string;
};

// Mock data for demonstration
const mockClaims: Claim[] = [
  {
    id: '1',
    metricKey: 'revenue',
    period: { start: '2025-01-01', end: '2025-01-31' },
    claimedValue: 85000,
    status: 'verified',
    notes: 'January revenue from Phoenix territory',
    evidenceFiles: ['january_sales.csv', 'commission_report.pdf'],
    submittedAt: '2025-02-01'
  },
  {
    id: '2',
    metricKey: 'installs',
    period: { start: '2025-02-01', end: '2025-02-28' },
    claimedValue: 42,
    status: 'pending',
    notes: 'February install count including weekend blitz',
    evidenceFiles: ['install_photos.zip'],
    submittedAt: '2025-03-01'
  },
  {
    id: '3',
    metricKey: 'policies',
    period: { start: '2024-12-01', end: '2024-12-31' },
    claimedValue: 28,
    status: 'rejected',
    notes: 'December policy sales - some documentation missing',
    evidenceFiles: ['policies_dec.xlsx'],
    submittedAt: '2025-01-05'
  }
];

export default function ClaimsList() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'verified':
        return 'bg-[#28D1B4]/20 text-[#28D1B4] border-[#28D1B4]/30';
      case 'rejected':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      default:
        return 'bg-[#F3F3F3]/20 text-[#F3F3F3] border-[#F3F3F3]/30';
    }
  };

  const formatValue = (metricKey: string, value: number) => {
    switch (metricKey) {
      case 'revenue':
      case 'acv':
        return `$${value.toLocaleString()}`;
      default:
        return value.toString();
    }
  };

  return (
    <div className="card p-5" data-testid="claims-list">
      <div className="poster-head-xl mb-4">Claims History</div>
      
      {mockClaims.length === 0 ? (
        <p className="text-[#F3F3F3]/60 text-center py-8">No claims submitted yet</p>
      ) : (
        <div className="space-y-4">
          {mockClaims.map((claim) => (
            <div 
              key={claim.id} 
              className="bg-[#F3F3F3]/5 border border-[#F3F3F3]/10 rounded-lg p-4"
              data-testid={`claim-${claim.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="poster-head text-lg uppercase">
                      {claim.metricKey.replace(/([A-Z])/g, ' $1').trim()}
                    </h3>
                    <span 
                      className={`px-2 py-1 rounded text-xs border uppercase poster-head ${getStatusColor(claim.status)}`}
                      data-testid={`status-${claim.status}`}
                    >
                      {claim.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#F3F3F3]/70">
                    {claim.period.start} → {claim.period.end}
                  </p>
                </div>
                <div className="text-right">
                  <div className="poster-num-lg text-[#28D1B4]">
                    {formatValue(claim.metricKey, claim.claimedValue)}
                  </div>
                  <p className="text-xs text-[#F3F3F3]/60">
                    Submitted {new Date(claim.submittedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              {claim.notes && (
                <p className="text-sm text-[#F3F3F3]/80 mb-3">
                  {claim.notes}
                </p>
              )}
              
              {claim.evidenceFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-[#F3F3F3]/60">Evidence:</span>
                  {claim.evidenceFiles.map((file, index) => (
                    <span 
                      key={index}
                      className="text-xs bg-[#28D1B4]/20 text-[#28D1B4] px-2 py-1 rounded"
                    >
                      {file}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}