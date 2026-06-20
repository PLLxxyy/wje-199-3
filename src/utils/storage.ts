import { AppData, Expense, Member } from '../types/Expense';

const STORAGE_KEY = 'rent-tracker-data';

const MEMBER_COLORS = ['#FF6B35', '#2196F3', '#4CAF50', '#9C27B0', '#FFC107', '#F44336', '#00BCD4', '#795548'];

function generateDefaultMembers(count: number): Member[] {
  const members: Member[] = [];
  for (let i = 0; i < count; i++) {
    members.push({
      id: `member_${i + 1}`,
      name: `成员${i + 1}`,
      color: MEMBER_COLORS[i % MEMBER_COLORS.length],
    });
  }
  return members;
}

const DEFAULT_DATA: AppData = {
  expenses: [],
  roommates: 2,
  members: generateDefaultMembers(2),
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA, members: generateDefaultMembers(2) };
    const data = JSON.parse(raw) as AppData & { members?: Member[] };

    let members: Member[];
    if (Array.isArray(data.members) && data.members.length > 0) {
      members = data.members;
    } else {
      const roommates = typeof data.roommates === 'number' && data.roommates > 0 ? data.roommates : 2;
      members = generateDefaultMembers(roommates);
    }

    const expenses = Array.isArray(data.expenses)
      ? data.expenses.map(e => ({
          ...e,
          payer: e.payer || '',
        }))
      : [];

    const roommates = typeof data.roommates === 'number' && data.roommates > 0 ? data.roommates : 2;

    return {
      expenses,
      roommates,
      members,
    };
  } catch {
    return { ...DEFAULT_DATA, members: generateDefaultMembers(2) };
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function addExpense(expenses: Expense[], expense: Expense): Expense[] {
  return [expense, ...expenses];
}

export function deleteExpense(expenses: Expense[], id: string): Expense[] {
  return expenses.filter(e => e.id !== id);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function addMember(members: Member[], name: string): Member[] {
  const color = MEMBER_COLORS[members.length % MEMBER_COLORS.length];
  return [...members, { id: generateId(), name: name.trim(), color }];
}

export function updateMember(members: Member[], id: string, name: string): Member[] {
  return members.map(m => (m.id === id ? { ...m, name: name.trim() } : m));
}

export function deleteMember(members: Member[], id: string): Member[] {
  return members.filter(m => m.id !== id);
}

export function getMemberById(members: Member[], id: string): Member | undefined {
  return members.find(m => m.id === id);
}

export function updateExpensePayer(expenses: Expense[], id: string, payer: string): Expense[] {
  return expenses.map(e => (e.id === id ? { ...e, payer } : e));
}

export const UNKNOWN_PAYER_ID = '';
export const UNKNOWN_PAYER_NAME = '未知付款人';
export const UNKNOWN_PAYER_COLOR = '#999999';

export { MEMBER_COLORS };
