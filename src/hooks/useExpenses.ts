import { useState, useCallback, useEffect } from 'react';
import { Expense, AppData, getMonthKey, Member } from '../types/Expense';
import { loadData, saveData, addExpense, deleteExpense, generateId, addMember as addMemberUtil, updateMember as updateMemberUtil, deleteMember as deleteMemberUtil, updateExpensePayer } from '../utils/storage';

export function useExpenses() {
  const [data, setData] = useState<AppData>(() => loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  const add = useCallback((category: string, amount: number, note: string, date: string, payer: string) => {
    const expense: Expense = {
      id: generateId(),
      category,
      amount,
      note,
      date,
      createdAt: Date.now(),
      payer,
    };
    setData(prev => ({
      ...prev,
      expenses: addExpense(prev.expenses, expense),
    }));
  }, []);

  const remove = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      expenses: deleteExpense(prev.expenses, id),
    }));
  }, []);

  const setRoommates = useCallback((count: number) => {
    setData(prev => ({
      ...prev,
      roommates: count,
    }));
  }, []);

  const clearAll = useCallback(() => {
    setData({ expenses: [], roommates: 2, members: [] });
  }, []);

  const getMonthExpenses = useCallback((year: number, month: number): Expense[] => {
    const key = getMonthKey(year, month);
    return data.expenses.filter(e => e.date.startsWith(key));
  }, [data.expenses]);

  const getMonthTotal = useCallback((year: number, month: number): number => {
    return getMonthExpenses(year, month).reduce((sum, e) => sum + e.amount, 0);
  }, [getMonthExpenses]);

  const getCategoryTotal = useCallback((year: number, month: number): Record<string, number> => {
    const expenses = getMonthExpenses(year, month);
    const result: Record<string, number> = {};
    for (const e of expenses) {
      result[e.category] = (result[e.category] || 0) + e.amount;
    }
    return result;
  }, [getMonthExpenses]);

  const getYearTotal = useCallback((year: number): number => {
    return data.expenses
      .filter(e => e.date.startsWith(String(year)))
      .reduce((sum, e) => sum + e.amount, 0);
  }, [data.expenses]);

  const getMonthlyTotals = useCallback((year: number): number[] => {
    const totals = new Array(12).fill(0);
    data.expenses
      .filter(e => e.date.startsWith(String(year)))
      .forEach(e => {
        const month = parseInt(e.date.split('-')[1], 10) - 1;
        totals[month] += e.amount;
      });
    return totals;
  }, [data.expenses]);

  const getPayerTotal = useCallback((year: number, month: number): Record<string, number> => {
    const expenses = getMonthExpenses(year, month);
    const result: Record<string, number> = {};
    for (const e of expenses) {
      result[e.payer] = (result[e.payer] || 0) + e.amount;
    }
    return result;
  }, [getMonthExpenses]);

  const addMember = useCallback((name: string) => {
    setData(prev => ({
      ...prev,
      members: addMemberUtil(prev.members, name),
    }));
  }, []);

  const updateMember = useCallback((id: string, name: string) => {
    setData(prev => ({
      ...prev,
      members: updateMemberUtil(prev.members, id, name),
    }));
  }, []);

  const removeMember = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      members: deleteMemberUtil(prev.members, id),
    }));
  }, []);

  const setExpensePayer = useCallback((id: string, payer: string) => {
    setData(prev => ({
      ...prev,
      expenses: updateExpensePayer(prev.expenses, id, payer),
    }));
  }, []);

  return {
    data,
    add,
    remove,
    setRoommates,
    clearAll,
    getMonthExpenses,
    getMonthTotal,
    getCategoryTotal,
    getYearTotal,
    getMonthlyTotals,
    getPayerTotal,
    addMember,
    updateMember,
    removeMember,
    setExpensePayer,
  };
}
