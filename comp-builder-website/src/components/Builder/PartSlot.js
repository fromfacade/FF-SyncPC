import React from 'react';

const PartSlot = ({ type, label, part, onAdd, onRemove, error, isPurchased, onTogglePurchased }) => {
    return (
        <div style={{ ...styles.row, ...(error ? styles.rowError : {}) }}>
            {/* Category Column */}
            <div style={styles.colCategory}>
                {label}
                {error && <div style={styles.errorMsg}>{error}</div>}
            </div>

            {/* Part Name / Empty State Column */}
            <div style={styles.colDetails}>
                {part ? (
                    <div style={styles.partInfoWrapper}>
                        <div style={styles.imagePlaceholder}>
                            <img src={part.image} alt={part.name} style={styles.partImg} />
                        </div>
                        <div style={styles.partName}>{part.name}</div>
                    </div>
                ) : (
                    <div style={styles.emptyStateText}>Not selected</div>
                )}
            </div>

            {/* Price Column */}
            <div style={styles.colPrice}>
                {part ? `$${part.price}` : '--'}
            </div>

            {/* Purchased Column */}
            <div style={styles.colPurchased}>
                {part && (
                    <label style={styles.purchasedLabel}>
                        <input
                            type="checkbox"
                            checked={isPurchased}
                            onChange={() => onTogglePurchased(type)}
                            style={styles.checkbox}
                        />
                        Purchased
                    </label>
                )}
            </div>

            {/* Actions Column */}
            <div style={styles.colActions}>
                {part ? (
                    <>
                        <button style={styles.btnChange} onClick={() => onAdd(type)}>Change</button>
                        <button style={styles.btnRemove} onClick={() => onRemove(type)}>Remove</button>
                    </>
                ) : (
                    <button style={styles.btnAdd} onClick={() => onAdd(type)}>
                        + Choose
                    </button>
                )}
            </div>
        </div>
    );
};

const styles = {
    row: {
        display: 'grid',
        gridTemplateColumns: '150px 1fr 100px 120px 160px',
        alignItems: 'center',
        padding: '0.75rem 1rem',
        backgroundColor: 'var(--color-bg-card)',
        borderBottom: '1px solid var(--color-border)',
        transition: 'background-color 0.2s ease',
    },
    rowError: {
        backgroundColor: 'rgba(255, 77, 77, 0.05)',
        borderLeft: '4px solid #ff4d4d',
        paddingLeft: '0.5rem',
    },
    colCategory: {
        fontSize: '0.875rem',
        fontWeight: '700',
        color: 'var(--color-text-muted)',
        textTransform: 'uppercase',
    },
    colDetails: {
        display: 'flex',
        alignItems: 'center',
    },
    colPrice: {
        fontWeight: 'bold',
        color: 'var(--color-primary)',
        fontSize: '1.1rem',
    },
    colPurchased: {
        display: 'flex',
        alignItems: 'center',
    },
    colActions: {
        display: 'flex',
        gap: '0.5rem',
        justifyContent: 'flex-end',
    },
    partInfoWrapper: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
    },
    imagePlaceholder: {
        width: '40px',
        height: '40px',
        backgroundColor: 'var(--color-bg-dark)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        border: '1px solid var(--color-border)'
    },
    partImg: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    partName: {
        fontWeight: '600',
        color: '#fff',
        fontSize: '0.95rem'
    },
    emptyStateText: {
        color: 'var(--color-text-muted)',
        fontStyle: 'italic',
        opacity: 0.6
    },
    purchasedLabel: {
        fontSize: '0.8rem',
        color: 'var(--color-text-muted)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        cursor: 'pointer',
    },
    checkbox: {
        accentColor: 'var(--color-primary)'
    },
    btnAdd: {
        backgroundColor: 'var(--color-primary)',
        color: '#000',
        padding: '0.4rem 0.8rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.8rem',
        fontWeight: 'bold',
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.2s'
    },
    btnChange: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        color: '#fff',
        padding: '0.4rem 0.6rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.8rem',
        border: '1px solid var(--color-border)',
        cursor: 'pointer',
        transition: 'background 0.2s'
    },
    btnRemove: {
        backgroundColor: 'rgba(255,77,77,0.1)',
        color: '#ff4d4d',
        padding: '0.4rem 0.6rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.8rem',
        border: '1px solid rgba(255,77,77,0.3)',
        cursor: 'pointer',
        transition: 'background 0.2s'
    },
    errorMsg: {
        color: '#ff4d4d',
        fontSize: '0.75rem',
        marginTop: '0.25rem',
        fontWeight: '600',
    }
};

export default PartSlot;
