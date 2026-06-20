import React, { useMemo } from 'react';
import { CATEGORIES, Member, UNKNOWN_PAYER_ID, UNKNOWN_PAYER_NAME, UNKNOWN_PAYER_COLOR } from '../types/Expense';
import { BarChart } from '../components/BarChart';

interface StatsPageProps {
  year: number;
  month: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  monthTotal: number;
  categoryTotals: Record<string, number>;
  payerTotals: Record<string, number>;
  members: Member[];
  roommates: number;
}

export const StatsPage: React.FC<StatsPageProps> = ({
  year, month, onPrevMonth, onNextMonth,
  monthTotal, categoryTotals, payerTotals, members, roommates,
}) => {
  const monthLabel = `${year}年${month}月`;

  const sortedCategories = useMemo(() => {
    return CATEGORIES
      .map(cat => ({
        ...cat,
        amount: categoryTotals[cat.id] || 0,
        pct: monthTotal > 0 ? ((categoryTotals[cat.id] || 0) / monthTotal * 100) : 0,
      }))
      .filter(c => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [categoryTotals, monthTotal]);

  const sortedPayers = useMemo(() => {
    const payers: { id: string; name: string; color: string; amount: number; pct: number }[] = [];
    for (const m of members) {
      const amount = payerTotals[m.id] || 0;
      if (amount > 0) {
        payers.push({
          ...m,
          amount,
          pct: monthTotal > 0 ? (amount / monthTotal * 100) : 0,
        });
      }
    }
    const unknownAmount = payerTotals[UNKNOWN_PAYER_ID] || 0;
    if (unknownAmount > 0) {
      payers.push({
        id: UNKNOWN_PAYER_ID,
        name: UNKNOWN_PAYER_NAME,
        color: UNKNOWN_PAYER_COLOR,
        amount: unknownAmount,
        pct: monthTotal > 0 ? (unknownAmount / monthTotal * 100) : 0,
      });
    }
    return payers.sort((a, b) => b.amount - a.amount);
  }, [members, payerTotals, monthTotal]);

  const hasData = monthTotal > 0;

  return (
    <div className="page">
      <div className="page-inner">
        {/* Month nav */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 20, marginBottom: 16, padding: '8px 0'
        }}>
          <button className="month-nav-btn" onClick={onPrevMonth}
            style={{ background: '#F0F0F0', color: '#333' }}>&lt;</button>
          <span style={{ fontSize: 16, fontWeight: 700 }}>{monthLabel}</span>
          <button className="month-nav-btn" onClick={onNextMonth}
            style={{ background: '#F0F0F0', color: '#333' }}>&gt;</button>
        </div>

        {/* Total */}
        <div className="stats-total-bar">
          <div className="stats-total-value">¥{monthTotal.toFixed(monthTotal % 1 === 0 ? 0 : 2)}</div>
          <div className="stats-total-label">本月总支出</div>
        </div>

        {/* Payer breakdown */}
        {sortedPayers.length > 0 && (
          <div className="chart-card">
            <div className="chart-title">谁花了多少</div>
            {sortedPayers.map(payer => (
              <div key={payer.id || 'unknown-payer'} style={{ marginBottom: 12 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 14, marginBottom: 4
                }}>
                  <span>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: payer.color,
                        color: 'white',
                        fontSize: 12,
                        textAlign: 'center',
                        lineHeight: '20px',
                        marginRight: 6,
                        verticalAlign: 'middle',
                      }}
                    >
                      {payer.name.charAt(0)}
                    </span>
                    {payer.name}
                  </span>
                  <span style={{ fontWeight: 600 }}>
                    ¥{payer.amount.toFixed(payer.amount % 1 === 0 ? 0 : 2)}
                    <span style={{ color: '#999', fontSize: 12, marginLeft: 4 }}>
                      ({payer.pct.toFixed(1)}%)
                    </span>
                  </span>
                </div>
                <div style={{
                  height: 8, background: '#F0F0F0', borderRadius: 4, overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: payer.pct + '%',
                    background: payer.color,
                    borderRadius: 4,
                    transition: 'width 0.4s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bar Chart */}
        <div className="chart-card">
          <div className="chart-title">分类支出柱状图</div>
          <div className="chart-container">
            <BarChart data={categoryTotals} width={340} height={220} />
          </div>
        </div>

        {/* Category proportion list */}
        {hasData && (
          <div className="chart-card">
            <div className="chart-title">各类别占比</div>
            {sortedCategories.map(cat => (
              <div key={cat.id} style={{ marginBottom: 12 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 14, marginBottom: 4
                }}>
                  <span>{cat.icon} {cat.name}</span>
                  <span style={{ fontWeight: 600 }}>
                    ¥{cat.amount.toFixed(cat.amount % 1 === 0 ? 0 : 2)}
                    <span style={{ color: '#999', fontSize: 12, marginLeft: 4 }}>
                      ({cat.pct.toFixed(1)}%)
                    </span>
                  </span>
                </div>
                <div style={{
                  height: 8, background: '#F0F0F0', borderRadius: 4, overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: cat.pct + '%',
                    background: cat.color,
                    borderRadius: 4,
                    transition: 'width 0.4s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Split per person */}
        {hasData && (
          <div className="split-card">
            <div className="split-header">
              <span className="split-title">每人分摊</span>
              <span className="split-badge">{roommates}人均分</span>
            </div>
            <div className="split-amount">
              <span className="yuan">¥</span>
              {(monthTotal / roommates).toFixed(2)}
            </div>
            <div className="split-desc">
              总支出 ¥{monthTotal.toFixed(2)} ÷ {roommates}人
            </div>
          </div>
        )}

        {!hasData && (
          <div className="chart-card" style={{ textAlign: 'center', color: '#999' }}>
            暂无数据
          </div>
        )}
      </div>
    </div>
  );
};
