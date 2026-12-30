import { formatBytes, StorageBreakdown } from '../services/storage';

interface StorageRingProps {
  data: StorageBreakdown;
  size?: number;
}

export function StorageRing({ data, size = 132 }: StorageRingProps) {
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const userBytes = data.hubBytes + data.vanhmicoLocalBytes + data.vanhmicoIdbBytes + data.cleanboxLocalBytes;
  const totalShown = Math.max(userBytes + data.cacheBytes, 1);

  // Vòng ngoài thể hiện tỷ lệ phân bổ giữa Dữ liệu người dùng & Bộ đệm Offline
  const userRatio = Math.min(1, userBytes / totalShown);
  const cacheRatio = Math.min(1 - userRatio, data.cacheBytes / totalShown);

  const userDash = Math.max(userBytes > 0 ? 6 : 0, userRatio * circumference);
  const cacheDash = Math.max(data.cacheBytes > 0 ? 6 : 0, cacheRatio * circumference);

  const totalLabel = formatBytes(Math.max(data.usageBytes, userBytes));

  return (
    <div className="storage-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-subtle)"
            strokeWidth={stroke}
          />
          {cacheDash > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--app-vanhmico)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${cacheDash} ${circumference}`}
              strokeDashoffset={-userDash}
              style={{ transition: 'stroke-dasharray 320ms ease' }}
            />
          )}
          {userDash > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${userDash} ${circumference}`}
              style={{ transition: 'stroke-dasharray 320ms ease' }}
            />
          )}
        </g>
      </svg>
      <div className="storage-ring-center">
        <span className="storage-ring-value">{totalLabel}</span>
        <span className="storage-ring-label">trên thiết bị</span>
      </div>
    </div>
  );
}
