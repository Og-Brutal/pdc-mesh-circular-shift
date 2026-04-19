import { calculateComplexity } from '../utils/shiftLogic';
import './ComplexityPanel.css';

export default function ComplexityPanel({ p, q }) {
  if (!p || !q) return null;

  const data = calculateComplexity(p, q);
  const maxSteps = Math.max(data.meshSteps, data.ringSteps, 1);

  return (
    <div className="complexity-panel">
      <div className="panel-header">
        <div className="panel-icon">📊</div>
        <h2>Complexity Analysis</h2>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Row Shift</span>
          <span className="metric-value purple">{data.rowShiftAmount}</span>
          <span className="metric-formula">q mod √p = {q} mod {Math.sqrt(p)}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Column Shift</span>
          <span className="metric-value blue">{data.colShiftAmount}</span>
          <span className="metric-formula">⌊q/√p⌋ = ⌊{q}/{Math.sqrt(p)}⌋</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Total Mesh Steps</span>
          <span className="metric-value green">{data.meshSteps}</span>
          <span className="metric-formula">{data.rowShiftAmount} + {data.colShiftAmount}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Ring Steps</span>
          <span className="metric-value amber">{data.ringSteps}</span>
          <span className="metric-formula">min({q}, {p - q})</span>
        </div>
      </div>

      <div className="formula-section">
        <h3>Step Count Formulas</h3>
        <div className="formula-row">
          <span className="formula-label">Ring:</span>
          <code className="formula-code">{data.ringFormula}</code>
        </div>
        <div className="formula-row">
          <span className="formula-label">Mesh:</span>
          <code className="formula-code">{data.meshFormula}</code>
        </div>
      </div>

      {/* Bar Chart Comparison */}
      <div className="chart-section">
        <h3>Mesh vs Ring Steps</h3>
        <div className="bar-chart">
          <div className="bar-row">
            <span className="bar-label">Mesh</span>
            <div className="bar-track">
              <div
                className="bar-fill mesh-bar"
                style={{ width: `${(data.meshSteps / maxSteps) * 100}%` }}
              >
                <span className="bar-value">{data.meshSteps}</span>
              </div>
            </div>
          </div>
          <div className="bar-row">
            <span className="bar-label">Ring</span>
            <div className="bar-track">
              <div
                className="bar-fill ring-bar"
                style={{ width: `${(data.ringSteps / maxSteps) * 100}%` }}
              >
                <span className="bar-value">{data.ringSteps}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`efficiency-badge ${parseFloat(data.efficiency) > 0 ? 'positive' : 'neutral'}`}>
        {parseFloat(data.efficiency) > 0 ? (
          <>
            <span className="efficiency-icon">⚡</span>
            Mesh is <strong>{data.efficiency}%</strong> more efficient than Ring
          </>
        ) : parseFloat(data.efficiency) < 0 ? (
          <>
            <span className="efficiency-icon">📈</span>
            Ring is <strong>{Math.abs(parseFloat(data.efficiency))}%</strong> more efficient
          </>
        ) : (
          <>
            <span className="efficiency-icon">🔄</span>
            Both topologies have equal step count
          </>
        )}
      </div>
    </div>
  );
}
