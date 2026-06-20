import React, { useState } from 'react';
import { Member } from '../types/Expense';

interface SettingsPageProps {
  roommates: number;
  members: Member[];
  onSetRoommates: (n: number) => void;
  onAddMember: (name: string) => void;
  onUpdateMember: (id: string, name: string) => void;
  onDeleteMember: (id: string) => void;
  onClearAll: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  roommates, members, onSetRoommates,
  onAddMember, onUpdateMember, onDeleteMember, onClearAll,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleAddMember = () => {
    if (newMemberName.trim()) {
      onAddMember(newMemberName.trim());
      setNewMemberName('');
      setShowAddMember(false);
    }
  };

  const startEdit = (member: Member) => {
    setEditingId(member.id);
    setEditingName(member.name);
  };

  const saveEdit = () => {
    if (editingId && editingName.trim()) {
      onUpdateMember(editingId, editingName.trim());
    }
    setEditingId(null);
    setEditingName('');
  };

  const handleDeleteMember = (id: string) => {
    onDeleteMember(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="page">
      <div className="page-inner">
        <div className="section-title">成员管理</div>
        <div className="settings-card">
          {members.map((member, index) => (
            <div key={member.id} className="settings-item" style={{ borderBottom: index < members.length - 1 ? '1px solid #F0F0F0' : 'none' }}>
              {editingId === member.id ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                  <div
                    className="member-avatar"
                    style={{ background: member.color }}
                  >
                    {member.name.charAt(0)}
                  </div>
                  <input
                    className="form-input"
                    style={{ flex: 1, height: 36, fontSize: 14 }}
                    value={editingName}
                    onChange={e => setEditingName(e.target.value)}
                    autoFocus
                    onBlur={saveEdit}
                    onKeyDown={e => {
                      if (e.key === 'Enter') saveEdit();
                      if (e.key === 'Escape') { setEditingId(null); setEditingName(''); }
                    }}
                  />
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      className="member-avatar"
                      style={{ background: member.color }}
                    >
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <div className="settings-label">{member.name}</div>
                      <div className="settings-desc">成员 {index + 1}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="member-action-btn"
                      onClick={() => startEdit(member)}
                    >编辑</button>
                    <button
                      className="member-action-btn member-action-delete"
                      onClick={() => setDeleteConfirmId(member.id)}
                    >删除</button>
                  </div>
                </>
              )}
            </div>
          ))}
          <div className="settings-item" style={{ borderBottom: 'none' }}>
            <button
              className="btn-add-member"
              onClick={() => setShowAddMember(true)}
            >
              + 添加成员
            </button>
          </div>
        </div>

        <div className="section-title" style={{ marginTop: 24 }}>合租设置</div>
        <div className="settings-card">
          <div className="settings-item">
            <div>
              <div className="settings-label">合租人数</div>
              <div className="settings-desc">用于计算每人分摊金额</div>
            </div>
            <div className="stepper">
              <button
                className="stepper-btn"
                onClick={() => onSetRoommates(Math.max(1, roommates - 1))}
                disabled={roommates <= 1}
              >-</button>
              <span className="stepper-value">{roommates}</span>
              <button
                className="stepper-btn"
                onClick={() => onSetRoommates(Math.min(20, roommates + 1))}
                disabled={roommates >= 20}
              >+</button>
            </div>
          </div>
        </div>

        <div className="section-title" style={{ marginTop: 24 }}>数据管理</div>
        <div className="settings-card">
          <div className="settings-item">
            <div>
              <div className="settings-label">存储方式</div>
              <div className="settings-desc">数据保存在浏览器 localStorage</div>
            </div>
            <span style={{ color: 'var(--success)', fontSize: 13, fontWeight: 500 }}>本地存储</span>
          </div>
          <div className="settings-item" style={{ borderBottom: 'none' }}>
            <button
              className="btn-danger"
              style={{ textAlign: 'left', padding: 0 }}
              onClick={() => setShowConfirm(true)}
            >
              清除所有数据
            </button>
          </div>
        </div>

        <div className="section-title" style={{ marginTop: 24 }}>关于</div>
        <div className="settings-card">
          <div className="settings-item">
            <div>
              <div className="settings-label">租房记账本</div>
              <div className="settings-desc">版本 1.0.0 · 纯前端 · 无需登录</div>
            </div>
          </div>
        </div>

        {showConfirm && (
          <div className="confirm-overlay" onClick={() => setShowConfirm(false)}>
            <div className="confirm-box" onClick={e => e.stopPropagation()}>
              <div className="confirm-msg">
                确定要清除所有记账数据吗？<br />此操作不可撤销。
              </div>
              <div className="confirm-actions">
                <button
                  className="confirm-btn confirm-btn-cancel"
                  onClick={() => setShowConfirm(false)}
                >取消</button>
                <button
                  className="confirm-btn confirm-btn-ok"
                  onClick={() => { onClearAll(); setShowConfirm(false); }}
                >确认清除</button>
              </div>
            </div>
          </div>
        )}

        {showAddMember && (
          <div className="confirm-overlay" onClick={() => setShowAddMember(false)}>
            <div className="confirm-box" onClick={e => e.stopPropagation()}>
              <div className="confirm-msg" style={{ fontWeight: 600, marginBottom: 16 }}>
                添加新成员
              </div>
              <input
                className="form-input"
                style={{ marginBottom: 20 }}
                placeholder="请输入成员姓名"
                value={newMemberName}
                onChange={e => setNewMemberName(e.target.value)}
                autoFocus
              />
              <div className="confirm-actions">
                <button
                  className="confirm-btn confirm-btn-cancel"
                  onClick={() => setShowAddMember(false)}
                >取消</button>
                <button
                  className="confirm-btn confirm-btn-ok"
                  style={{ background: 'var(--primary)' }}
                  onClick={handleAddMember}
                  disabled={!newMemberName.trim()}
                >添加</button>
              </div>
            </div>
          </div>
        )}

        {deleteConfirmId && (
          <div className="confirm-overlay" onClick={() => setDeleteConfirmId(null)}>
            <div className="confirm-box" onClick={e => e.stopPropagation()}>
              <div className="confirm-msg">
                确定删除该成员吗？<br />已有记账记录不会被删除。
              </div>
              <div className="confirm-actions">
                <button
                  className="confirm-btn confirm-btn-cancel"
                  onClick={() => setDeleteConfirmId(null)}
                >取消</button>
                <button
                  className="confirm-btn confirm-btn-ok"
                  onClick={() => handleDeleteMember(deleteConfirmId)}
                >确认删除</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
