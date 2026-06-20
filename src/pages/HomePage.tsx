import React, { useState, useMemo } from 'react';
import { CATEGORIES, Member, getPayerDisplay, UNKNOWN_PAYER_ID, UNKNOWN_PAYER_NAME, UNKNOWN_PAYER_COLOR } from '../types/Expense';
import { Expense } from '../types/Expense';

interface HomePageProps {
  year: number;
  month: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  monthTotal: number;
  categoryTotals: Record<string, number>;
  payerTotals: Record<string, number>;
  expenses: Expense[];
  members: Member[];
  roommates: number;
  onAddClick: () => void;
  onDelete: (id: string) => void;
  onSetPayer: (id: string, payer: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  year, month, onPrevMonth, onNextMonth,
  monthTotal, categoryTotals, payerTotals, expenses,
  members, roommates, onAddClick, onDelete, onSetPayer,
}) => {
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [showSplit, setShowSplit] = useState(false);
  const [editingPayerId, setEditingPayerId] = useState<string | null>(null);

  const monthLabel = `${year}年${month}月`;

  const categoryItems = useMemo(() => {
    return CATEGORIES
      .map(cat => ({
        ...cat,
        total: categoryTotals[cat.id] || 0,
        count: expenses.filter(e => e.category === cat.id).length,
      }))
      .filter(item => item.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [categoryTotals, expenses]);

  const payerItems = useMemo(() => {
    const items: { id: string; name: string; color: string; total: number; count: number }[] = [];
    for (const m of members) {
      const total = payerTotals[m.id] || 0;
      const count = expenses.filter(e => e.payer === m.id).length;
      if (total > 0) {
        items.push({ ...m, total, count });
      }
    }
    const unknownTotal = payerTotals[UNKNOWN_PAYER_ID] || 0;
    const unknownCount = expenses.filter(e => !e.payer).length;
    if (unknownTotal > 0) {
      items.push({
        id: UNKNOWN_PAYER_ID,
        name: UNKNOWN_PAYER_NAME,
        color: UNKNOWN_PAYER_COLOR,
        total: unknownTotal,
        count: unknownCount,
      });
    }
    return items.sort((a, b) => b.total - a.total);
  }, [members, payerTotals, expenses]);

  const perPerson = roommates > 0 ? monthTotal / roommates : 0;

  const groupedExpenses = useMemo(() => {
    if (!expandedCat) return [];
    return expenses
      .filter(e => e.category === expandedCat)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  }, [expenses, expandedCat]);

  const formatAmount = (v: number) => v.toFixed(v % 1 === 0 ? 0 : 2);

  const handlePayerClick = (e: React.MouseEvent, expenseId: string) => {
    e.stopPropagation();
    setEditingPayerId(editingPayerId === expenseId ? null : expenseId);
  };

  const handleSelectPayer = (e: React.MouseEvent, expenseId: string, payerId: string) => {
    e.stopPropagation();
    onSetPayer(expenseId, payerId);
    setEditingPayerId(null);
  };

  return (
    <div className="page">
      <div className="page-inner">
        {/* Month total card */}
        <div className="total-card">
          <div className="month-nav">
            <button className="month-nav-btn" onClick={onPrevMonth}>&lt;</button>
            <span className="month-label">{monthLabel}</span>
            <button className="month-nav-btn" onClick={onNextMonth}>&gt;</button>
          </div>
          <div className="total-label">本月总支出</div>
          <div className="total-amount">
            <span className="yuan">¥</span>
            {formatAmount(monthTotal)}
          </div>
        </div>

        {/* Payer breakdown */}
        {payerItems.length > 0 && (
          <>
            <div className="section-title">谁花了多少</div>
            <div className="cat-card">
              {payerItems.map(item => (
                <div key={item.id || 'unknown'} className="cat-item">
                  <div
                    className="cat-icon"
                    style={{ background: item.color + '20', color: item.color }}
                  >
                    {item.name.charAt(0)}
                  </div>
                  <div className="cat-info">
                    <div className="cat-name">{item.name}</div>
                    <div className="cat-count">{item.count}笔</div>
                  </div>
                  <div className="cat-amount">¥{formatAmount(item.total)}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Category breakdown */}
        {categoryItems.length > 0 ? (
          <>
            <div className="section-title">分类明细</div>
            <div className="cat-card">
              {categoryItems.map(item => (
                <React.Fragment key={item.id}>
                  <div
                    className="cat-item"
                    onClick={() => setExpandedCat(expandedCat === item.id ? null : item.id)}
                  >
                    <div
                      className="cat-icon"
                      style={{ background: item.color + '18' }}
                    >
                      {item.icon}
                    </div>
                    <div className="cat-info">
                      <div className="cat-name">{item.name}</div>
                      <div className="cat-count">{item.count}笔</div>
                    </div>
                    <div className="cat-amount">¥{formatAmount(item.total)}</div>
                  </div>
                  {expandedCat === item.id && groupedExpenses.length > 0 && (
                    <>
                      {groupedExpenses.map(exp => {
                        const payer = getPayerDisplay(members, exp.payer);
                        const isUnknown = !exp.payer;
                        const isEditing = editingPayerId === exp.id;
                        return (
                          <div className="expense-row" key={exp.id}>
                            <span className="expense-date">{exp.date.slice(5)}</span>
                            <span className="expense-note">{exp.note || '-'}</span>
                            {isEditing ? (
                              <div className="payer-picker-popup" onClick={e => e.stopPropagation()}>
                                {members.map(m => (
                                  <span
                                    key={m.id}
                                    className="payer-picker-item"
                                    style={{ background: m.color + '20', color: m.color }}
                                    onClick={e => handleSelectPayer(e, exp.id, m.id)}
                                  >
                                    {m.name}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span
                                className={`expense-payer ${isUnknown ? 'expense-payer-unknown' : ''}`}
                                style={{
                                  background: payer.color + '20',
                                  color: payer.color,
                                }}
                                onClick={e => handlePayerClick(e, exp.id)}
                                title={isUnknown ? '点击选择付款人' : '点击更换付款人'}
                              >
                                {payer.name}
                                {isUnknown && ' ▾'}
                              </span>
                            )}
                            <span className="expense-amount">¥{formatAmount(exp.amount)}</span>
                            <button
                              className="expense-delete"
                              onClick={(e) => { e.stopPropagation(); onDelete(exp.id); }}
                              title="删除"
                            >✕</button>
                          </div>
                        );
                      })}
                    </>
                  )}
                </React.Fragment>
              ))}
            </div>
          </>
        ) : (
          <div className="cat-card">
            <div className="cat-empty">
              暂无记录，点击右上角 + 开始记账
            </div>
          </div>
        )}

        {/* Cost split section */}
        {monthTotal > 0 && (
          <>
            <div style={{ height: 16 }} />
            <div className="split-card">
              <div className="split-header">
                <span className="split-title">合租分摊</span>
                <span className="split-badge">{roommates}人合租</span>
              </div>
              <div className="split-amount">
                <span className="yuan">¥</span>
                {formatAmount(perPerson)}
              </div>
              <div className="split-desc">每人应付 (共{roommates}人均摊)</div>
              <button className="split-toggle" onClick={() => setShowSplit(!showSplit)}>
                {showSplit ? '收起明细' : '查看分类明细'}
              </button>
              {showSplit && (
                <div style={{ marginTop: 8 }}>
                  {categoryItems.map(item => (
                    <div className="split-detail-row" key={item.id}>
                      <span>{item.icon} {item.name}</span>
                      <span className="split-detail-amount">
                        ¥{formatAmount(item.total / roommates)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
