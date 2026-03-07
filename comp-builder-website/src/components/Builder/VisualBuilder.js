import React, { useState } from 'react';
import { CATEGORIES } from '../../data/parts';

const VisualBuilder = ({ build, onPartSelect, onPartRemove, errors = {}, isPartLocked = () => false }) => {
    const [activePopup, setActivePopup] = useState(null);

    const allParts = [
        'case', 'motherboard', 'cpu', 'cpuCooler', 'ram', 'gpu', 
        'storage', 'psu', 'monitor', 'keyboard', 'mouse'
    ];

    const positions = {
        motherboard: { x: 50, y: 48 },
        cpu: { x: 50, y: 35 },
        cpuCooler: { x: 50, y: 22 },
        ram: { x: 68, y: 48 },
        gpu: { x: 50, y: 65 },
        storage: { x: 70, y: 78 },
        psu: { x: 30, y: 78 },
        case: { x: 25, y: 22 },
        
        monitor: { x: 50, y: 6 },
        keyboard: { x: 50, y: 94 },
        mouse: { x: 85, y: 90 },
    };

    const connections = [
        { from: 'motherboard', to: 'cpu', type: 'solid' },
        { from: 'motherboard', to: 'ram', type: 'solid' },
        { from: 'motherboard', to: 'gpu', type: 'solid' },
        { from: 'motherboard', to: 'storage', type: 'solid' },
        { from: 'motherboard', to: 'psu', type: 'solid' },
        { from: 'cpu', to: 'cpuCooler', type: 'dotted' },
    ];

    const handleNodeClick = (key, hasPart, locked) => {
        if (locked) return;
        if (hasPart) {
            setActivePopup(activePopup === key ? null : key);
        } else {
            onPartSelect(key);
        }
    };

    return (
        <div style={styles.wrapper}>
            <div style={styles.graphArea} onClick={() => setActivePopup(null)}>
                
                {/* PC Chassis Environment Background */}
                <div style={styles.chassisFrame}>
                    <div style={styles.chassisLabel}>PC Chassis</div>
                </div>

                {/* Connection Lines */}
                <svg style={styles.svg}>
                    {connections.map((conn, i) => {
                        const start = positions[conn.from];
                        const end = positions[conn.to];
                        if (!start || !end) return null;

                        const isConnected = !!build[conn.from] && !!build[conn.to];

                        return (
                            <line
                                key={i}
                                x1={`${start.x}%`} y1={`${start.y}%`}
                                x2={`${end.x}%`} y2={`${end.y}%`}
                                stroke={isConnected ? 'var(--color-primary)' : 'var(--color-border)'}
                                strokeWidth={isConnected ? "3" : "2"}
                                strokeDasharray={conn.type === 'dotted' ? '6,6' : 'none'}
                                opacity={isConnected ? 0.8 : 0.4}
                                style={{
                                    filter: isConnected ? 'drop-shadow(0 0 5px rgba(0,210,255,0.5))' : 'none',
                                    transition: 'all 0.4s ease'
                                }}
                            />
                        );
                    })}
                </svg>

                {/* Nodes */}
                {allParts.map(key => {
                    const pos = positions[key];
                    if (!pos) return null;

                    const part = build[key];
                    const hasError = !!errors[key];
                    const locked = isPartLocked(key);
                    const isActivePopup = activePopup === key;

                    return (
                        <div key={key} style={{
                            position: 'absolute',
                            transform: 'translate(-50%, -50%)',
                            left: `${pos.x}%`,
                            top: `${pos.y}%`,
                            zIndex: isActivePopup ? 50 : 10,
                        }}>
                            <div 
                                style={{
                                    ...styles.nodeCard,
                                    borderColor: hasError ? '#ff4d4d' : part ? 'var(--color-primary)' : 'var(--color-border)',
                                    cursor: locked ? 'not-allowed' : 'pointer',
                                    opacity: locked ? 0.4 : 1,
                                    boxShadow: hasError ? '0 0 20px rgba(255, 77, 77, 0.2)' : part ? '0 0 20px rgba(0, 210, 255, 0.1), inset 0 0 10px rgba(0, 210, 255, 0.05)' : '0 4px 6px rgba(0,0,0,0.2)',
                                    background: part ? 'linear-gradient(135deg, rgba(30,35,45,0.9), rgba(0,210,255,0.1))' : 'rgba(30, 35, 45, 0.8)',
                                    transform: part ? 'scale(1)' : 'scale(0.95)',
                                }}
                                onMouseEnter={(e) => {
                                    if(!locked) e.currentTarget.style.transform = 'scale(1.05)';
                                }}
                                onMouseLeave={(e) => {
                                    if(!locked) e.currentTarget.style.transform = part ? 'scale(1)' : 'scale(0.95)';
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleNodeClick(key, !!part, locked);
                                }}
                            >
                                <div style={styles.nodeIconBox}>
                                    {locked ? (
                                        <span style={{ fontSize: '1.2rem' }}>🔒</span>
                                    ) : part ? (
                                        <img src={part.image} alt={part.name} style={styles.partImage} />
                                    ) : (
                                        <span style={{ fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>+</span>
                                    )}
                                </div>

                                <div style={styles.nodeTextContainer}>
                                    <span style={styles.nodeCategory}>{CATEGORIES[key]}</span>
                                    {part ? (
                                        <span style={styles.nodeNameFilled}>{part.name}</span>
                                    ) : (
                                        <span style={{ ...styles.nodeNameEmpty, color: hasError ? '#ff4d4d' : 'var(--color-text-muted)' }}>
                                            {hasError ? 'Conflict' : 'Empty Slot'}
                                        </span>
                                    )}
                                    {part && <div style={styles.statusDot}></div>}
                                </div>
                            </div>

                            {/* Pop-up Card inside the positioned node wrapper */}
                            {isActivePopup && part && (
                                <div 
                                    style={{
                                        ...styles.popupCard,
                                        top: pos.y > 60 ? 'auto' : 'calc(100% + 15px)',
                                        bottom: pos.y > 60 ? 'calc(100% + 15px)' : 'auto',
                                        animation: pos.y > 60 ? 'slideUp 0.3s ease' : 'slideDown 0.3s ease',
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div style={styles.popupHeader}>
                                        <h4 style={styles.popupTitle}>{part.name}</h4>
                                        <button onClick={() => setActivePopup(null)} style={styles.popupCloseBtn}>&times;</button>
                                    </div>
                                    
                                    <div style={styles.popupSpecsGrid}>
                                        {part.brand && <div><strong style={{color:'#ccc'}}>Brand:</strong><br/>{part.brand}</div>}
                                        {part.socket && <div><strong style={{color:'#ccc'}}>Socket:</strong><br/>{part.socket}</div>}
                                        {part.formFactor && <div><strong style={{color:'#ccc'}}>Form:</strong><br/>{part.formFactor}</div>}
                                        {part.type && <div><strong style={{color:'#ccc'}}>Type:</strong><br/>{part.type}</div>}
                                        {part.memoryType && <div><strong style={{color:'#ccc'}}>Mem Type:</strong><br/>{part.memoryType}</div>}
                                        {part.speed && <div><strong style={{color:'#ccc'}}>Speed:</strong><br/>{part.speed}</div>}
                                        {part.memory && <div><strong style={{color:'#ccc'}}>VRAM:</strong><br/>{part.memory}</div>}
                                        {part.watts && <div><strong style={{color:'#ccc'}}>Power:</strong><br/>{part.watts}</div>}
                                        {part.rating && <div><strong style={{color:'#ccc'}}>Rating:</strong><br/>{part.rating}</div>}
                                        {part.res && <div><strong style={{color:'#ccc'}}>Res:</strong><br/>{part.res}</div>}
                                        {part.hz && <div><strong style={{color:'#ccc'}}>Refresh:</strong><br/>{part.hz}</div>}
                                        {part.switch && <div><strong style={{color:'#ccc'}}>Switch:</strong><br/>{part.switch}</div>}
                                        {part.dpi && <div><strong style={{color:'#ccc'}}>DPI:</strong><br/>{part.dpi}</div>}
                                    </div>

                                    <div style={styles.popupFooter}>
                                        <div style={styles.popupPrice}>${part.price}</div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button style={styles.buyBtn} onClick={() => alert('Opening store page...')}>Buy</button>
                                            <button style={styles.removeBtn} onClick={() => {
                                                onPartRemove(key);
                                                setActivePopup(null);
                                            }}>Remove</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const styles = {
    wrapper: {
        display: 'flex',
        backgroundColor: 'var(--color-bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        marginBottom: '2rem',
        overflow: 'hidden',
        height: '800px',
        position: 'relative',
    },
    graphArea: {
        flex: 1,
        position: 'relative',
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    chassisFrame: {
        position: 'absolute',
        width: '65%',
        height: '75%',
        left: '50%',
        top: '48%',
        transform: 'translate(-50%, -50%)',
        border: '2px solid rgba(255,255,255,0.05)',
        borderRadius: '24px',
        backgroundColor: 'rgba(0,0,0,0.2)',
        boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)',
        zIndex: 1,
        pointerEvents: 'none'
    },
    chassisLabel: {
        position: 'absolute',
        top: '-12px',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'var(--color-bg-main)',
        padding: '0 16px',
        color: 'var(--color-text-muted)',
        fontSize: '0.85rem',
        letterSpacing: '2px',
        textTransform: 'uppercase',
        borderRadius: '12px'
    },
    svg: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
    },
    nodeCard: {
        width: '160px',
        height: '70px',
        display: 'flex',
        alignItems: 'center',
        borderStyle: 'solid',
        borderWidth: '1px',
        borderRadius: 'var(--radius-md)',
        padding: '8px',
        gap: '12px',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    },
    nodeIconBox: {
        width: '45px',
        height: '45px',
        backgroundColor: 'var(--color-bg-dark)',
        borderRadius: '8px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        border: '1px solid rgba(255,255,255,0.05)',
        flexShrink: 0,
        overflow: 'hidden'
    },
    partImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        animation: 'fadeIn 0.5s ease-out'
    },
    nodeTextContainer: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
    },
    nodeCategory: {
        fontSize: '0.65rem',
        color: 'var(--color-text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    nodeNameFilled: {
        fontSize: '0.8rem',
        color: '#fff',
        fontWeight: 'bold',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden'
    },
    nodeNameEmpty: {
        fontSize: '0.8rem',
        fontWeight: 'bold'
    },
    statusDot: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-primary)',
        marginTop: '4px',
        boxShadow: '0 0 5px var(--color-primary)'
    },
    popupCard: {
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '260px',
        backgroundColor: 'rgba(20, 22, 27, 0.95)',
        border: '1px solid var(--color-primary)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        zIndex: 100,
        boxShadow: '0 10px 40px rgba(0,0,0,0.8), 0 0 20px rgba(0,210,255,0.1)',
        backdropFilter: 'blur(10px)',
        cursor: 'default'
    },
    popupHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px'
    },
    popupTitle: {
        margin: 0,
        fontSize: '1rem',
        color: '#fff',
        paddingRight: '10px'
    },
    popupCloseBtn: {
        background: 'transparent',
        border: 'none',
        color: 'var(--color-text-muted)',
        cursor: 'pointer',
        fontSize: '1.2rem'
    },
    popupSpecsGrid: {
        fontSize: '0.75rem',
        color: 'var(--color-text-muted)',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '8px',
        marginBottom: '16px',
    },
    popupFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    popupPrice: {
        fontSize: '1.1rem',
        fontWeight: 'bold',
        color: 'var(--color-primary)'
    },
    buyBtn: {
        background: 'var(--color-primary)',
        color: '#000',
        border: 'none',
        padding: '6px 12px',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '0.8rem'
    },
    removeBtn: {
        background: 'rgba(255, 77, 77, 0.1)',
        color: '#ff4d4d',
        border: '1px solid rgba(255, 77, 77, 0.3)',
        padding: '6px 12px',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '0.8rem'
    }
};

export default VisualBuilder;
