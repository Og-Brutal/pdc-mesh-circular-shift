import { useState, useCallback } from 'react';
import ControlPanel from './components/ControlPanel';
import MeshGrid from './components/MeshGrid';
import ComplexityPanel from './components/ComplexityPanel';
import { performFullShift, verifyShift } from './utils/shiftLogic';
import './App.css';

function App() {
  const [p, setP] = useState(16);
  const [q, setQ] = useState(6);
  const [shiftResult, setShiftResult] = useState(null);
  const [currentStage, setCurrentStage] = useState(null);
  const [verified, setVerified] = useState(null);

  const handleStart = useCallback((newP, newQ) => {
    setP(newP);
    setQ(newQ);
    setVerified(null);

    const result = performFullShift(newP, newQ);
    setShiftResult(result);
    setCurrentStage('initial');
  }, []);

  const handleNextStage = useCallback(() => {
    if (currentStage === 'initial') setCurrentStage('row');
    else if (currentStage === 'row') setCurrentStage('column');
    else if (currentStage === 'column') {
      setCurrentStage('complete');
      const isCorrect = verifyShift(shiftResult.afterColumnShift, p, q);
      setVerified(isCorrect);
    }
  }, [currentStage, shiftResult, p, q]);

  const handleReset = useCallback(() => {
    setShiftResult(null);
    setCurrentStage(null);
    setVerified(null);
  }, []);

  return (
    <div className="app">
      {/* Animated background */}
      <div className="bg-gradient" />
      <div className="bg-grid" />

      {/* Header */}
      <header className="app-header">
        <h1>
          <span className="title-icon">🔄</span>
          Mesh Circular Shift Visualizer
        </h1>
        <p className="subtitle">
          Interactive visualization of circular q-shift on a 2D mesh topology
        </p>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {/* Left sidebar: Controls + Complexity */}
        <aside className="sidebar">
          <ControlPanel
            onStart={handleStart}
            onReset={handleReset}
            onNextStage={handleNextStage}
            currentStage={currentStage}
          />
          <ComplexityPanel p={p} q={q} />
        </aside>

        {/* Center: Grid visualizations */}
        <section className="grid-section">
          {!shiftResult && !currentStage && (
            <div className="empty-state">
              <div className="empty-icon">🎯</div>
              <h3>Ready to Visualize</h3>
              <p>Set p and q values, then click <strong>Start Shift</strong> to see the circular shift animation on the mesh grid.</p>
              <div className="formula-preview">
                <code>Node i → Node (i + q) mod p</code>
              </div>
            </div>
          )}

          {shiftResult && (
            <>
              {currentStage && (
                <div className="execution-trace-panel">
                  <h3>Execution Trace: <span>{currentStage === 'initial' ? 'Initial Grid Configured' : currentStage === 'row' ? 'After Row Shift' : currentStage === 'column' ? 'After Column Shift' : 'Final Simulation Complete'}</span></h3>
                  <div className="stage-stepper">
                    <div className={`step-circle ${['initial', 'row', 'column', 'complete'].includes(currentStage) ? 'active' : ''}`}>1</div>
                    <div className="step-label">Initial</div>
                    <div className={`step-line ${['row', 'column', 'complete'].includes(currentStage) ? 'active' : ''}`} />
                    <div className={`step-circle ${['row', 'column', 'complete'].includes(currentStage) ? 'active' : ''}`}>2</div>
                    <div className="step-label">Row Shift</div>
                    <div className={`step-line ${['column', 'complete'].includes(currentStage) ? 'active' : ''}`} />
                    <div className={`step-circle ${['column', 'complete'].includes(currentStage) ? 'active' : ''}`}>3</div>
                    <div className="step-label">Col Shift</div>
                    <div className={`step-line ${currentStage === 'complete' ? 'active' : ''}`} />
                    <div className={`step-circle ${currentStage === 'complete' ? 'active' : ''}`}>4</div>
                    <div className="step-label">Verify</div>
                  </div>
                </div>
              )}

              <div className="grids-row">
                <MeshGrid
                  grid={shiftResult.initial}
                  arrows={[]}
                  p={p}
                  stage="initial"
                  label="Initial State"
                />
                {(currentStage === 'row' || currentStage === 'column' || currentStage === 'complete') && (
                  <MeshGrid
                    grid={shiftResult.afterRowShift}
                    arrows={shiftResult.rowShiftArrows}
                    p={p}
                    stage="row"
                    label={`After Row Shift (right by ${q % Math.sqrt(p)})`}
                  />
                )}
              </div>

              {(currentStage === 'column' || currentStage === 'complete') && (
                <div className="grids-row">
                  <MeshGrid
                    grid={shiftResult.afterColumnShift}
                    arrows={shiftResult.columnShiftArrows}
                    p={p}
                    stage="column"
                    label={`After Column Shift (up by ⌊${q}/${Math.sqrt(p)}⌋ = ${Math.floor(q / Math.sqrt(p))})`}
                  />
                  {currentStage === 'complete' && verified !== null && (
                    <div className="verification-card">
                      <div className={`verification-status ${verified ? 'success' : 'error'}`}>
                        <span className="verification-icon">{verified ? '✅' : '❌'}</span>
                        <h3>{verified ? 'Shift Verified Correct!' : 'Verification Failed'}</h3>
                        <p>
                          {verified
                            ? `All ${p} nodes correctly received data from node (i − ${q} + ${p}) mod ${p}`
                            : 'Some nodes have incorrect data values'}
                        </p>
                      </div>
                      <div className="shift-summary">
                        <h4>Shift Summary</h4>
                        <div className="summary-row">
                          <span>Operation</span>
                          <span>Circular {q}-shift on {Math.sqrt(p)}×{Math.sqrt(p)} mesh</span>
                        </div>
                        <div className="summary-row">
                          <span>Row Shift</span>
                          <span>{q % Math.sqrt(p)} positions right</span>
                        </div>
                        <div className="summary-row">
                          <span>Column Shift</span>
                          <span>{Math.floor(q / Math.sqrt(p))} positions up (+ carry)</span>
                        </div>
                        <div className="summary-row">
                          <span>Mesh Steps</span>
                          <span>{q % Math.sqrt(p) + Math.floor(q / Math.sqrt(p))}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>Mesh Circular Shift Visualizer — Parallel & Distributed Computing</p>
      </footer>
    </div>
  );
}

export default App;
