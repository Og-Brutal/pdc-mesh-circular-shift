import { useState } from 'react';
import { validateP, validateQ } from '../utils/shiftLogic';
import './ControlPanel.css';

export default function ControlPanel({ onStart, onReset, onNextStage, currentStage }) {
  const [p, setP] = useState(16);
  const [q, setQ] = useState(6);
  const [errors, setErrors] = useState({});

  const perfectSquares = [4, 9, 16, 25, 36, 49, 64];

  const handlePChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setP(val);
    const newErrors = { ...errors };
    if (!validateP(val)) {
      newErrors.p = 'p must be a perfect square between 4 and 64';
    } else {
      delete newErrors.p;
    }
    if (q >= val) {
      newErrors.q = `q must be between 1 and ${val - 1}`;
    } else {
      delete newErrors.q;
    }
    setErrors(newErrors);
  };

  const handleQChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setQ(val);
    const newErrors = { ...errors };
    if (!validateQ(val, p)) {
      newErrors.q = `q must be between 1 and ${p - 1}`;
    } else {
      delete newErrors.q;
    }
    setErrors(newErrors);
  };

  const canStart = validateP(p) && validateQ(q, p) && !currentStage;

  return (
    <div className="control-panel">
      <div className="panel-header">
        <div className="panel-icon">⚙️</div>
        <h2>Configuration Control</h2>
      </div>

      <div className="input-group">
        <label htmlFor="input-p">
          <span className="label-text">Number of Nodes (p)</span>
          <span className="label-hint">Perfect square, 4–64</span>
        </label>
        <select
          id="input-p"
          value={p}
          onChange={handlePChange}
          disabled={!!currentStage}
          className={errors.p ? 'error' : ''}
        >
          {perfectSquares.map(sq => (
            <option key={sq} value={sq}>
              {sq} ({Math.sqrt(sq)}×{Math.sqrt(sq)} mesh)
            </option>
          ))}
        </select>
        {errors.p && <span className="error-msg">{errors.p}</span>}
      </div>

      <div className="input-group">
        <label htmlFor="input-q">
          <span className="label-text">Shift Distance (q)</span>
          <span className="label-hint">1 to {p - 1}</span>
        </label>
        <input
          id="input-q"
          type="number"
          min={1}
          max={p - 1}
          value={q}
          onChange={handleQChange}
          disabled={!!currentStage}
          className={errors.q ? 'error' : ''}
        />
        {errors.q && <span className="error-msg">{errors.q}</span>}
      </div>

      <div className="info-box">
        <div className="info-row">
          <span>Grid Size</span>
          <span className="info-value">{Math.sqrt(p)} × {Math.sqrt(p)}</span>
        </div>
        <div className="info-row">
          <span>Row Shift (q mod √p)</span>
          <span className="info-value">{q % Math.sqrt(p)}</span>
        </div>
        <div className="info-row">
          <span>Col Shift (⌊q/√p⌋)</span>
          <span className="info-value">{Math.floor(q / Math.sqrt(p))}</span>
        </div>
      </div>

      <div className="button-group">
        {!currentStage || currentStage === 'complete' ? (
          <button
            id="btn-start"
            className="btn btn-primary"
            onClick={() => onStart(p, q)}
            disabled={!canStart && currentStage !== 'complete'}
          >
            {currentStage === 'complete' ? '↻ Restart Simulation' : '▶ Generate Init State'}
          </button>
        ) : (
          <button
            id="btn-next"
            className="btn btn-primary"
            onClick={onNextStage}
          >
            {currentStage === 'initial' ? '▶ Run Stage 2 (Row Shift)' : 
             currentStage === 'row' ? '▶ Run Stage 3 (Col Shift)' : 
             '▶ Verify Check (Final)'}
          </button>
        )}
        <button
          id="btn-reset"
          className="btn btn-secondary"
          onClick={onReset}
          disabled={!currentStage}
        >
          ↺ Reset Simulation
        </button>
      </div>
    </div>
  );
}
