import React, { useState } from 'react';

// ==========================================
// 1. DONUT / PIE CHART COMPONENT
// ==========================================
export function DonutChart({ data, title }) {
    const total = data.reduce((acc, curr) => acc + curr.value, 0);
    let accumulatedAngle = 0;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
            <h3 className="chart-title">{title}</h3>
            
            {total === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexGrow: 1, color: 'var(--text-muted)' }}>
                    No data available
                </div>
            ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: '1rem', flexGrow: 1 }}>
                    {/* SVG Circular Donut */}
                    <div style={{ position: 'relative', width: '160px', height: '160px' }}>
                        <svg width="100%" height="100%" viewBox="0 0 42 42" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="4" />
                            {data.map((item, idx) => {
                                const percentage = (item.value / total) * 100;
                                const strokeDasharray = `${percentage} ${100 - percentage}`;
                                const strokeDashoffset = 100 - accumulatedAngle + 25; // +25 to start at top center
                                accumulatedAngle += percentage;

                                return (
                                    <circle
                                        key={idx}
                                        cx="21"
                                        cy="21"
                                        r="15.915"
                                        fill="transparent"
                                        stroke={item.color}
                                        strokeWidth="4"
                                        strokeDasharray={strokeDasharray}
                                        strokeDashoffset={strokeDashoffset}
                                        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                                    />
                                );
                            })}
                        </svg>
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            textAlign: 'center'
                        }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total</span>
                            <div style={{ fontSize: '1.25rem', fontWeight: '800' }}>
                                {total >= 1000 ? `${(total / 1000).toFixed(1)}k` : total.toFixed(0)}
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '120px' }}>
                        {data.map((item, idx) => {
                            const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
                            return (
                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }} />
                                    <span style={{ color: 'var(--text-secondary)' }}>{item.name}:</span>
                                    <span style={{ fontWeight: '600' }}>{percent}%</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

// ==========================================
// 2. LINE / AREA CHART COMPONENT
// ==========================================
export function LineChart({ data, xKey, yKeys, colors, title, yUnit = "" }) {
    const [hoveredPoint, setHoveredPoint] = useState(null);

    if (!data || data.length === 0) {
        return (
            <div className="chart-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>No data available</span>
            </div>
        );
    }

    // Find min/max values
    const allValues = data.flatMap(d => yKeys.map(k => d[k] || 0));
    const maxValue = Math.max(...allValues, 10);
    const minValue = 0;
    const valueRange = maxValue - minValue;

    // Viewbox Dimensions
    const width = 500;
    const height = 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 40 };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Helper functions for mapping coordinates
    const getX = (index) => padding.left + (index / (data.length - 1)) * chartWidth;
    const getY = (val) => padding.top + chartHeight - ((val - minValue) / valueRange) * chartHeight;

    // Generate Path descriptions
    const paths = yKeys.map((key) => {
        return data.map((d, i) => {
            const x = getX(i);
            const y = getY(d[key] || 0);
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        }).join(' ');
    });

    // Generate Area path descriptions (filled below the line)
    const areaPaths = yKeys.map((key) => {
        if (data.length === 0) return '';
        const linePoints = data.map((d, i) => `${getX(i)} ${getY(d[key] || 0)}`).join(' L ');
        return `M ${getX(0)} ${padding.top + chartHeight} L ${linePoints} L ${getX(data.length - 1)} ${padding.top + chartHeight} Z`;
    });

    // Y Axis ticks
    const yTicks = 4;
    const ticks = Array.from({ length: yTicks }, (_, i) => minValue + (valueRange / (yTicks - 1)) * i);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="chart-title" style={{ marginBottom: 0 }}>{title}</h3>
                {/* Custom Legend */}
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {yKeys.map((key, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: colors[i] }} />
                            <span style={{ color: 'var(--text-secondary)' }}>{key}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ position: 'relative', width: '100%', flexGrow: 1, minHeight: '160px' }}>
                <svg 
                    viewBox={`0 0 ${width} ${height}`} 
                    preserveAspectRatio="xMidYMid meet"
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%'
                    }}
                >
                    {/* Grid Lines */}
                    {ticks.map((tick, i) => {
                        const y = getY(tick);
                        return (
                            <g key={i}>
                                <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                                <text x={padding.left - 8} y={y + 4} fill="var(--text-muted)" fontSize="9" textAnchor="end">
                                    {tick.toFixed(0)}{yUnit}
                                </text>
                            </g>
                        );
                    })}

                    {/* X Axis labels */}
                    {data.map((d, i) => {
                        if (i % Math.ceil(data.length / 6) !== 0 && i !== data.length - 1) return null;
                        const x = getX(i);
                        return (
                            <text key={i} x={x} y={height - padding.bottom + 15} fill="var(--text-muted)" fontSize="9" textAnchor="middle">
                                {d[xKey]}
                            </text>
                        );
                    })}

                    {/* Area Fills for a glowing glass effect */}
                    {areaPaths.map((path, idx) => (
                        <path
                            key={idx}
                            d={path}
                            fill={colors[idx]}
                            fillOpacity="0.05"
                        />
                    ))}

                    {/* Line Paths */}
                    {paths.map((path, idx) => (
                        <path
                            key={idx}
                            d={path}
                            fill="none"
                            stroke={colors[idx]}
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    ))}

                    {/* Interactive Points / Hover Triggers */}
                    {data.map((d, i) => {
                        const x = getX(i);
                        return yKeys.map((key, idx) => {
                            const val = d[key] || 0;
                            const y = getY(val);
                            const isHovered = hoveredPoint && hoveredPoint.index === i && hoveredPoint.key === key;

                            return (
                                <g key={`${i}-${idx}`}
                                   onMouseEnter={() => setHoveredPoint({ index: i, key, val, date: d[xKey], x, y })}
                                   onMouseLeave={() => setHoveredPoint(null)}
                                   style={{ cursor: 'pointer' }}>
                                    <circle
                                        cx={x}
                                        cy={y}
                                        r={isHovered ? 5 : 3}
                                        fill={colors[idx]}
                                        stroke="var(--bg-card)"
                                        strokeWidth="1.5"
                                        style={{ transition: 'r 0.15s ease' }}
                                    />
                                    {/* Invisible larger hover target */}
                                    <circle cx={x} cy={y} r="10" fill="transparent" />
                                </g>
                            );
                        });
                    })}
                </svg>

                {/* Tooltip Popup */}
                {hoveredPoint && (
                    <div style={{
                        position: 'absolute',
                        left: `${(hoveredPoint.x / width) * 100}%`,
                        top: `${(hoveredPoint.y / height) * 100 - 25}%`,
                        transform: 'translate(-50%, -100%)',
                        backgroundColor: '#1E293B',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '6px',
                        padding: '0.4rem 0.6rem',
                        pointerEvents: 'none',
                        zIndex: 10,
                        boxShadow: '0 4px 10px rgba(0,0,0,0.4)',
                        fontSize: '0.75rem',
                        whiteSpace: 'nowrap'
                    }}>
                        <div style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>{hoveredPoint.date}</div>
                        <div style={{ color: '#fff', marginTop: '2px' }}>
                            {hoveredPoint.key}: <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{hoveredPoint.val.toFixed(1)}{yUnit}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ==========================================
// 3. STACKED / COLUMN BAR CHART COMPONENT
// ==========================================
export function StackedBarChart({ data, xKey, keys, colors, title }) {
    if (!data || data.length === 0) {
        return (
            <div className="chart-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>No data available</span>
            </div>
        );
    }

    // Calculate maximum sum for any single column
    const maxBarSum = Math.max(...data.map(d => keys.reduce((sum, key) => sum + (d[key] || 0), 0)), 10);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="chart-title" style={{ marginBottom: 0 }}>{title}</h3>
                {/* Legend */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {keys.map((key, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: colors[i] }} />
                            <span style={{ color: 'var(--text-secondary)' }}>{key}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Simple stacked progress visualizer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '220px', paddingRight: '0.5rem' }}>
                {data.map((d, index) => {
                    const rowSum = keys.reduce((sum, key) => sum + (d[key] || 0), 0);
                    return (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: '50px', fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
                                {d[xKey]}
                            </div>
                            
                            <div style={{
                                flexGrow: 1,
                                height: '12px',
                                backgroundColor: 'rgba(255,255,255,0.03)',
                                borderRadius: '6px',
                                display: 'flex',
                                overflow: 'hidden',
                                border: '1px solid rgba(255,255,255,0.04)'
                            }}>
                                {keys.map((key, idx) => {
                                    const val = d[key] || 0;
                                    const percentage = rowSum > 0 ? (val / maxBarSum) * 100 : 0;
                                    if (val === 0) return null;

                                    return (
                                        <div
                                            key={idx}
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor: colors[idx],
                                                height: '100%',
                                                transition: 'width 0.5s ease'
                                            }}
                                            title={`${key}: ${val} kg`}
                                        />
                                    );
                                })}
                            </div>

                            <div style={{ width: '55px', fontSize: '0.75rem', fontWeight: '700', color: '#fff' }}>
                                {rowSum.toFixed(0)} kg
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
