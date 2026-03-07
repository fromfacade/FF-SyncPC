import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { CATEGORIES } from '../../data/parts';

const ERROR_COLOR = '#ff6b6b';
const ERROR_GLOW = 'rgba(255, 107, 107, 0.22)';
const WARM_GLOW = 'rgba(176, 122, 46, 0.25)';
const WARM_GLOW_STRONG = 'rgba(210, 154, 69, 0.22)';

const VisualBuilder = ({ build, onPartSelect, onPartRemove, errors = {}, isPartLocked = () => false }) => {
    const [activePopup, setActivePopup] = useState(null);
    const [lineCoords, setLineCoords] = useState([]);
    const containerRef = useRef(null);
    const nodeRefs = useRef({});

    const connections = [
        { from: 'motherboard', to: 'cpu', type: 'solid' },
        { from: 'motherboard', to: 'ram', type: 'solid' },
        { from: 'motherboard', to: 'gpu', type: 'solid' },
        { from: 'motherboard', to: 'storage', type: 'solid' },
        { from: 'motherboard', to: 'psu', type: 'solid' },
        { from: 'cpu', to: 'cpuCooler', type: 'dotted' },
    ];

    const updateLines = () => {
        if (!containerRef.current) return;
        const containerRect = containerRef.current.getBoundingClientRect();
        
        const newCoords = connections.map(conn => {
            const startNode = nodeRefs.current[conn.from];
            const endNode = nodeRefs.current[conn.to];
            if (!startNode || !endNode) return null;

            const startRect = startNode.getBoundingClientRect();
            const endRect = endNode.getBoundingClientRect();

            return {
                ...conn,
                x1: startRect.left + startRect.width / 2 - containerRect.left,
                y1: startRect.top + startRect.height / 2 - containerRect.top,
                x2: endRect.left + endRect.width / 2 - containerRect.left,
                y2: endRect.top + endRect.height / 2 - containerRect.top,
            };
        }).filter(Boolean);

        setLineCoords(newCoords);
    };

    useLayoutEffect(() => {
        updateLines();
        
        const observer = new ResizeObserver(() => {
            requestAnimationFrame(updateLines);
        });
        
        if (containerRef.current) {
            observer.observe(containerRef.current);
        }
        
        // Also observe nodes to catch slow image loads resizing them
        Object.values(nodeRefs.current).forEach(node => {
            if (node) observer.observe(node);
        });

        window.addEventListener('resize', updateLines);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateLines);
        };
    }, [build]);
    
    // Fallback effect for late layout shifts (e.g. fonts loading)
    useEffect(() => {
        const timeout = setTimeout(updateLines, 150);
        return () => clearTimeout(timeout);
    }, []);

    const handleNodeClick = (key, hasPart, locked) => {
        if (locked) return;
        if (hasPart) {
            setActivePopup(activePopup === key ? null : key);
        } else {
            onPartSelect(key);
        }
    };

    const renderNode = (key) => {
        const part = build[key];
        const hasError = !!errors[key];
        const locked = isPartLocked(key);
        const isActivePopup = activePopup === key;
        
        const isBottomNode = ['psu', 'storage', 'keyboard', 'mouse'].includes(key);

        return (
            <div 
                key={key} 
                ref={el => nodeRefs.current[key] = el}
                style={{
                    position: 'relative',
                    zIndex: isActivePopup ? 50 : 10,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <div
                    style={{
                        ...styles.nodeCard,
                        borderColor: hasError ? ERROR_COLOR : part ? 'var(--color-primary)' : 'var(--color-border)',
                        cursor: locked ? 'not-allowed' : 'pointer',
                        opacity: locked ? 0.4 : 1,
                        boxShadow: hasError
                            ? `0 0 20px ${ERROR_GLOW}`
                            : part
                                ? `0 0 22px ${WARM_GLOW}, inset 0 0 14px rgba(210, 154, 69, 0.08)`
                                : '0 6px 16px rgba(0, 0, 0, 0.25)',
                        background: part
                            ? 'linear-gradient(135deg, rgba(28, 21, 15, 0.94), rgba(176, 122, 46, 0.12))'
                            : 'linear-gradient(135deg, rgba(24, 18, 12, 0.92), rgba(18, 14, 10, 0.88))',
                        transform: part ? 'scale(1)' : 'scale(0.95)',
                    }}
                    onMouseEnter={(e) => {
                        if (!locked) e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        if (!locked) e.currentTarget.style.transform = part ? 'scale(1)' : 'scale(0.95)';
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
                            <img src={part.image} alt={part.name} style={styles.partImage} onLoad={updateLines} />
                        ) : (
                            <span style={{ fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>+</span>
                        )}
                    </div>

                    <div style={styles.nodeTextContainer}>
                        <span style={styles.nodeCategory}>{CATEGORIES[key]}</span>
                        {part ? (
                            <span style={styles.nodeNameFilled}>{part.name}</span>
                        ) : (
                            <span style={{ ...styles.nodeNameEmpty, color: hasError ? ERROR_COLOR : 'var(--color-text-muted)' }}>
                                {hasError ? 'Conflict' : 'Empty Slot'}
                            </span>
                        )}
                        {part && <div style={styles.statusDot}></div>}
                    </div>
                </div>

                {isActivePopup && part && (
                    <div
                        style={{
                            ...styles.popupCard,
                            top: isBottomNode ? 'auto' : 'calc(100% + 15px)',
                            bottom: isBottomNode ? 'calc(100% + 15px)' : 'auto',
                            animation: isBottomNode ? 'slideUp 0.3s ease' : 'slideDown 0.3s ease',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={styles.popupHeader}>
                            <h4 style={styles.popupTitle}>{part.name}</h4>
                            <button onClick={() => setActivePopup(null)} style={styles.popupCloseBtn}>&times;</button>
                        </div>

                        <div style={styles.popupSpecsGrid}>
                            {part.brand && <div><strong style={{ color: 'var(--color-text-main)' }}>Brand:</strong><br />{part.brand}</div>}
                            {part.socket && <div><strong style={{ color: 'var(--color-text-main)' }}>Socket:</strong><br />{part.socket}</div>}
                            {part.formFactor && <div><strong style={{ color: 'var(--color-text-main)' }}>Form:</strong><br />{part.formFactor}</div>}
                            {part.type && <div><strong style={{ color: 'var(--color-text-main)' }}>Type:</strong><br />{part.type}</div>}
                            {part.memoryType && <div><strong style={{ color: 'var(--color-text-main)' }}>Mem Type:</strong><br />{part.memoryType}</div>}
                            {part.speed && <div><strong style={{ color: 'var(--color-text-main)' }}>Speed:</strong><br />{part.speed}</div>}
                            {part.memory && <div><strong style={{ color: 'var(--color-text-main)' }}>VRAM:</strong><br />{part.memory}</div>}
                            {part.watts && <div><strong style={{ color: 'var(--color-text-main)' }}>Power:</strong><br />{part.watts}</div>}
                            {part.rating && <div><strong style={{ color: 'var(--color-text-main)' }}>Rating:</strong><br />{part.rating}</div>}
                            {part.res && <div><strong style={{ color: 'var(--color-text-main)' }}>Res:</strong><br />{part.res}</div>}
                            {part.hz && <div><strong style={{ color: 'var(--color-text-main)' }}>Refresh:</strong><br />{part.hz}</div>}
                            {part.switch && <div><strong style={{ color: 'var(--color-text-main)' }}>Switch:</strong><br />{part.switch}</div>}
                            {part.dpi && <div><strong style={{ color: 'var(--color-text-main)' }}>DPI:</strong><br />{part.dpi}</div>}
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
    };

    const gridStyles = `
        .builder-chassis-grid {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            grid-template-rows: auto auto auto auto auto;
            gap: 2rem 1.5rem;
            justify-items: center;
            align-items: center;
            width: 100%;
        }
        
        @media (max-width: 900px) {
            .builder-chassis-grid {
                grid-template-columns: 1fr 1fr;
            }
            .builder-empty-cell {
                display: none !important;
            }
        }
        
        @media (max-width: 600px) {
            .builder-chassis-grid {
                grid-template-columns: 1fr;
            }
        }
    `;

    return (
        <div style={styles.wrapper}>
            <style>{gridStyles}</style>
            <div style={styles.graphArea} ref={containerRef} onClick={() => setActivePopup(null)}>
                
                <svg style={styles.svg}>
                    {lineCoords.map((conn, i) => {
                        const isConnected = !!build[conn.from] && !!build[conn.to];

                        return (
                            <line
                                key={i}
                                x1={conn.x1} y1={conn.y1}
                                x2={conn.x2} y2={conn.y2}
                                stroke={isConnected ? 'var(--color-primary)' : 'var(--color-border)'}
                                strokeWidth={isConnected ? '3' : '2'}
                                strokeDasharray={conn.type === 'dotted' ? '6,6' : 'none'}
                                opacity={isConnected ? 0.8 : 0.4}
                                style={{
                                    filter: isConnected ? `drop-shadow(0 0 8px ${WARM_GLOW_STRONG})` : 'none',
                                    transition: 'all 0.4s ease'
                                }}
                            />
                        );
                    })}
                </svg>

                <div style={styles.layoutContainer}>
                    {/* Top Peripherals */}
                    <div style={styles.peripheralsRow}>
                        {renderNode('monitor')}
                    </div>

                    {/* Chassis Container */}
                    <div style={styles.chassisContainer}>
                        <div style={styles.chassisLabel}>PC Chassis</div>
                        
                        <div className="builder-chassis-grid">
                            {/* Row 1 */}
                            <div className="builder-empty-cell" style={styles.gridCell}></div>
                            <div style={styles.gridCell}>{renderNode('cpuCooler')}</div>
                            <div className="builder-empty-cell" style={styles.gridCell}></div>

                            {/* Row 2 */}
                            <div style={styles.gridCell}>{renderNode('case')}</div>
                            <div style={styles.gridCell}>{renderNode('cpu')}</div>
                            <div className="builder-empty-cell" style={styles.gridCell}></div>

                            {/* Row 3 */}
                            <div className="builder-empty-cell" style={styles.gridCell}></div>
                            <div style={styles.gridCell}>{renderNode('motherboard')}</div>
                            <div style={styles.gridCell}>{renderNode('ram')}</div>

                            {/* Row 4 */}
                            <div className="builder-empty-cell" style={styles.gridCell}></div>
                            <div style={styles.gridCell}>{renderNode('gpu')}</div>
                            <div className="builder-empty-cell" style={styles.gridCell}></div>

                            {/* Row 5 */}
                            <div style={styles.gridCell}>{renderNode('psu')}</div>
                            <div className="builder-empty-cell" style={styles.gridCell}></div>
                            <div style={styles.gridCell}>{renderNode('storage')}</div>
                        </div>
                    </div>

                    {/* Bottom Peripherals */}
                    <div style={styles.peripheralsRow}>
                        {renderNode('keyboard')}
                        {renderNode('mouse')}
                    </div>
                </div>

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
        minHeight: '800px',
        position: 'relative',
    },
    graphArea: {
        flex: 1,
        position: 'relative',
        background:
            'radial-gradient(circle at top, rgba(210, 154, 69, 0.08), transparent 28%), linear-gradient(180deg, rgba(18, 14, 10, 0.96), rgba(14, 11, 7, 0.92))',
        padding: '3rem 1rem',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    layoutContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2.5rem',
        width: '100%',
        maxWidth: '900px',
        zIndex: 10,
    },
    peripheralsRow: {
        display: 'flex',
        justifyContent: 'center',
        gap: '2rem',
        flexWrap: 'wrap',
        width: '100%',
    },
    chassisContainer: {
        position: 'relative',
        width: '100%',
        padding: '3rem 2rem',
        border: '1px solid rgba(176, 122, 46, 0.22)',
        borderRadius: '24px',
        background: 'linear-gradient(180deg, rgba(24, 18, 12, 0.72), rgba(14, 11, 7, 0.55))',
        boxShadow: 'inset 0 0 55px rgba(0, 0, 0, 0.42), 0 0 24px rgba(176, 122, 46, 0.08)',
        zIndex: 1,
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
        borderRadius: '12px',
        border: '1px solid rgba(176, 122, 46, 0.18)',
    },
    gridCell: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        minHeight: '80px',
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
        minHeight: '80px',
        backdropFilter: 'blur(10px)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid',
        padding: '12px',
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        transition: 'all 0.3s ease',
    },
    nodeIconBox: {
        width: '45px',
        height: '45px',
        background: 'linear-gradient(135deg, rgba(18, 14, 10, 0.95), rgba(28, 21, 15, 0.9))',
        borderRadius: '8px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        border: '1px solid rgba(176, 122, 46, 0.16)',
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
        color: 'var(--color-text-main)',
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
        boxShadow: '0 0 8px rgba(176, 122, 46, 0.45)'
    },
    popupCard: {
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '260px',
        background:
            'linear-gradient(180deg, rgba(24, 18, 12, 0.96), rgba(18, 14, 10, 0.94))',
        border: '1px solid rgba(176, 122, 46, 0.4)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        zIndex: 100,
        boxShadow:
            '0 12px 40px rgba(0,0,0,0.72), 0 0 22px rgba(176, 122, 46, 0.14)',
        backdropFilter: 'blur(12px)',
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
        color: 'var(--color-text-main)',
        paddingRight: '10px'
    },
    popupCloseBtn: {
        background: 'transparent',
        border: 'none',
        color: 'var(--color-text-muted)',
        cursor: 'pointer',
        fontSize: '1.2rem',
        transition: 'color 0.2s ease'
    },
    popupSpecsGrid: {
        fontSize: '0.75rem',
        color: 'var(--color-text-muted)',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '8px',
        marginBottom: '16px',
        lineHeight: 1.45,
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
        background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
        color: 'var(--color-bg-main)',
        border: 'none',
        padding: '6px 12px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '0.8rem',
        boxShadow: '0 0 12px rgba(176, 122, 46, 0.2)'
    },
    removeBtn: {
        background: 'rgba(255, 107, 107, 0.1)',
        color: ERROR_COLOR,
        border: '1px solid rgba(255, 107, 107, 0.28)',
        padding: '6px 12px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.8rem'
    }
};

export default VisualBuilder;
