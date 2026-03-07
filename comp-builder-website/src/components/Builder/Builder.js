import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../../data/parts';
import { useAuth } from '../../context/AuthContext';
import PartSlot from './PartSlot';
import PartSelector from './PartSelector';
import VisualBuilder from './VisualBuilder';
import getCompatibleParts, { validateBuild } from './compatibility.js';

const Builder = () => {
    const [build, setBuild] = useState({});
    const [purchasedParts, setPurchasedParts] = useState({});
    const [selectorOpen, setSelectorOpen] = useState(null);
    const [viewMode, setViewMode] = useState('visual');
    const [guidedMode, setGuidedMode] = useState(true);
    const { user, saveBuild } = useAuth();

    const errors = validateBuild(build);

    const isPartLocked = (type) => {
        if (!guidedMode) return false;

        const partChildren = {
            cpu: ['motherboard', 'cpuCooler'],
            case: ['motherboard', 'cpuCooler'],
            motherboard: ['ram', 'gpu', 'storage', 'psu'],
            cpuCooler: ['ram', 'gpu', 'storage', 'psu'],
            ram: [],
            gpu: [],
            storage: [],
            psu: []
        };

        const children = partChildren[type] || [];
        const hasFilledChild = children.some(childKey => !!build[childKey]);
        if (hasFilledChild) return false;

        if (type === 'cpu' || type === 'case') return false;

        if (type === 'motherboard' || type === 'cpuCooler') {
            return !build.cpu || !build.case;
        }

        if (['psu', 'gpu', 'storage', 'ram'].includes(type)) {
            return !build.motherboard || !build.cpuCooler;
        }

        return false;
    };

    const handleAddPart = (type) => {
        if (isPartLocked(type)) {
            alert("Please complete previous steps first!");
            return;
        }
        setSelectorOpen(type);
    };

    const handleSelectPart = (type, part) => {
        setBuild(prev => ({ ...prev, [type]: part }));
        setSelectorOpen(null);
    };

    const handleRemovePart = (type) => {
        setBuild(prev => {
            const newBuild = { ...prev };
            delete newBuild[type];
            return newBuild;
        });
        setPurchasedParts(prev => {
            const newPurchased = { ...prev };
            delete newPurchased[type];
            return newPurchased;
        });
    };

    const handleTogglePurchased = (type) => {
        setPurchasedParts(prev => ({ ...prev, [type]: !prev[type] }));
    };

    const navigate = useNavigate();

    const handleSave = () => {
        if (!user) {
            navigate('/login');
            return;
        }

        const name = prompt("Enter a name for this build:");
        if (name) {
            saveBuild(name, { parts: build, purchased: purchasedParts }, total);
        }
    };

    const subtotal = Object.values(build).reduce((acc, part) => acc + part.price, 0);
    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const coreKeys = ['cpu', 'cpuCooler', 'motherboard', 'ram', 'gpu', 'storage', 'psu', 'case'];
    const peripheralKeys = ['monitor', 'keyboard', 'mouse'];

    return (
        <div style={styles.container}>
            <div style={styles.headerControls}>
                <div style={styles.leftControls}>
                    <div style={styles.toggleContainer}>
                        <button
                            style={{ ...styles.toggleBtn, ...(viewMode === 'visual' ? styles.toggleBtnActive : {}) }}
                            onClick={() => setViewMode('visual')}
                        >
                            Visual
                        </button>
                        <button
                            style={{ ...styles.toggleBtn, ...(viewMode === 'list' ? styles.toggleBtnActive : {}) }}
                            onClick={() => setViewMode('list')}
                        >
                            List
                        </button>
                    </div>
                </div>

                <div style={styles.rightControls}>
                    <div style={styles.modeWrapper}>
                        <div style={styles.guidedToggleContainer}>
                            <span style={styles.guidedLabel}>Guided Build Mode</span>
                            <button
                                style={{
                                    ...styles.guidedBtn,
                                    backgroundColor: guidedMode ? 'var(--color-primary)' : 'var(--color-bg-dark)',
                                    color: guidedMode ? '#000' : 'var(--color-text-muted)',
                                    borderColor: guidedMode ? 'var(--color-primary)' : 'var(--color-border)'
                                }}
                                onClick={() => setGuidedMode(!guidedMode)}
                            >
                                {guidedMode ? 'ON' : 'OFF'}
                            </button>
                        </div>
                        <div style={styles.guidedHelperText}>
                            {guidedMode 
                                ? "Recommended: Guides you through part selection in order." 
                                : "Freeform: Select categories in any order."}
                        </div>
                    </div>
                </div>
            </div>

            {viewMode === 'visual' ? (
                <VisualBuilder
                    build={build}
                    onPartSelect={handleAddPart}
                    onPartRemove={handleRemovePart}
                    errors={errors}
                    isPartLocked={isPartLocked}
                />
            ) : (
                <div style={styles.listContainer}>
                    <h2 style={styles.sectionHeader}>Core Components</h2>
                    <div style={styles.listGroup}>
                        {coreKeys.map(key => (
                            <PartSlot
                                key={key}
                                type={key}
                                label={CATEGORIES[key]}
                                part={build[key]}
                                onAdd={handleAddPart}
                                onRemove={handleRemovePart}
                                error={errors[key]}
                                isPurchased={!!purchasedParts[key]}
                                onTogglePurchased={handleTogglePurchased}
                            />
                        ))}
                    </div>

                    <h2 style={styles.sectionHeader}>Peripherals</h2>
                    <div style={styles.listGroup}>
                        {peripheralKeys.map(key => (
                            <PartSlot
                                key={key}
                                type={key}
                                label={CATEGORIES[key]}
                                part={build[key]}
                                onAdd={handleAddPart}
                                onRemove={handleRemovePart}
                                error={errors[key]}
                                isPurchased={!!purchasedParts[key]}
                                onTogglePurchased={handleTogglePurchased}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div style={styles.bottomBar}>
                <div style={styles.bottomBarContent}>
                    <div style={styles.priceBreakdown}>
                        <div style={styles.priceRow}>Subtotal: ${subtotal.toLocaleString()}</div>
                        <div style={styles.priceRow}>Tax (8%): ${tax.toFixed(2)}</div>
                        <div style={styles.totalPrice}>
                            Total: <span style={{ color: 'var(--color-primary)' }}>${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                    <button onClick={handleSave} style={styles.saveButton}>Save Build</button>
                </div>
            </div>

            {selectorOpen && (
                <PartSelector
                    type={selectorOpen}
                    label={CATEGORIES[selectorOpen]}
                    parts={getCompatibleParts(selectorOpen, build)}
                    isOpen={!!selectorOpen}
                    onClose={() => setSelectorOpen(null)}
                    onSelect={handleSelectPart}
                />
            )}
        </div>
    );
};

const styles = {
    container: {
        padding: '2rem 1rem 100px 1rem',
        maxWidth: '1200px',
        margin: '0 auto',
    },
    headerControls: {
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
    },
    leftControls: {
        display: 'flex',
        alignItems: 'center',
    },
    rightControls: {
        display: 'flex',
        alignItems: 'flex-start',
    },
    toggleContainer: {
        backgroundColor: 'var(--color-bg-card)',
        padding: '4px',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        gap: '4px',
        border: '1px solid var(--color-border)',
    },
    toggleBtn: {
        padding: '0.5rem 1.5rem',
        borderRadius: 'var(--radius-sm)',
        border: 'none',
        background: 'transparent',
        color: 'var(--color-text-muted)',
        cursor: 'pointer',
        fontWeight: '600',
        transition: 'all 0.2s',
    },
    toggleBtnActive: {
        backgroundColor: 'var(--color-bg-dark)',
        color: 'var(--color-primary)',
        boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
    },
    modeWrapper: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
    },
    guidedToggleContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        backgroundColor: 'var(--color-bg-card)',
        padding: '6px 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
    },
    guidedLabel: {
        color: 'var(--color-text-main)',
        fontWeight: '600',
        fontSize: '0.9rem',
        letterSpacing: '0.5px',
    },
    guidedBtn: {
        padding: '4px 12px',
        borderRadius: '12px',
        border: '1px solid',
        cursor: 'pointer',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        transition: 'all 0.2s ease',
    },
    guidedHelperText: {
        fontSize: '0.75rem',
        color: 'var(--color-text-muted)',
        marginTop: '6px',
        maxWidth: '220px',
        textAlign: 'right',
        lineHeight: 1.3,
    },
    listContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
        marginBottom: '4rem'
    },
    sectionHeader: {
        fontSize: '1.25rem',
        fontWeight: '700',
        color: '#fff',
        borderBottom: '2px solid var(--color-border)',
        paddingBottom: '0.5rem',
        marginBottom: '1rem',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    },
    listGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },
    bottomBar: {
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'var(--color-bg-card)',
        borderTop: '1px solid var(--color-border)',
        backdropFilter: 'blur(10px)',
        padding: '1rem',
        zIndex: 100,
        boxShadow: '0 -4px 20px rgba(0,0,0,0.3)',
    },
    bottomBarContent: {
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '2rem',
    },
    priceBreakdown: {
        textAlign: 'right',
    },
    priceRow: {
        fontSize: '0.875rem',
        color: 'var(--color-text-muted)',
        marginBottom: '0.25rem',
    },
    totalPrice: {
        fontSize: '1.5rem',
        fontWeight: '700',
    },
    saveButton: {
        backgroundColor: 'var(--color-primary)',
        color: '#000',
        border: 'none',
        padding: '0.75rem 2rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: '1rem',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 4px 15px rgba(0, 210, 255, 0.3)',
        transition: 'transform 0.2s',
    },
};

export default Builder;
