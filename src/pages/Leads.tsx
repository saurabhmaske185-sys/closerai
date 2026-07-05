import React, { useState, ChangeEvent, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Plus, Search, Filter, Download, Upload, MoreHorizontal, Mail, Phone, Globe, Edit2, Trash2, ChevronLeft, ChevronRight, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadsContext';
import { db } from '../lib/firebase';
import { collection, addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Lead } from '../types';
import { guestStorage } from '../lib/guestStorage';

const statusColors = {
  'New': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Contacted': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Qualified': 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  'Proposal Sent': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  'Won': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Lost': 'bg-red-500/10 text-red-400 border-red-500/20',
};

const priorityColors = {
  'High': 'text-red-400 bg-red-400/10',
  'Medium': 'text-amber-400 bg-amber-400/10',
  'Low': 'text-blue-400 bg-blue-400/10',
};

export default function Leads() {
  const { currentUser, isGuest } = useAuth();
  const { leads, isLoading: isLoadingLeads } = useLeads();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  
  const isLoading = isLoadingLeads;

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSelectAll = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedLeads(new Set(leads.map(l => l.id)));
    } else {
      setSelectedLeads(new Set());
    }
  };

  const handleSelectLead = (id: string) => {
    const newSelected = new Set(selectedLeads);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedLeads(newSelected);
  };

  const handleDelete = async (id: string) => {
    if(!confirm('Are you sure you want to delete this lead?')) return;
    try {
      if (isGuest) {
        const currentLeads = guestStorage.getLeads();
        const updated = currentLeads.filter(l => l.id !== id);
        guestStorage.saveLeads(updated);
        const newSelected = new Set(selectedLeads);
        newSelected.delete(id);
        setSelectedLeads(newSelected);
        showToast('Lead deleted successfully', 'success');
        return;
      }
      await deleteDoc(doc(db, 'leads', id));
      const newSelected = new Set(selectedLeads);
      newSelected.delete(id);
      setSelectedLeads(newSelected);
      showToast('Lead deleted successfully', 'success');
    } catch (error) {
      console.error("Error deleting lead", error);
      showToast('Failed to delete lead', 'error');
    }
  };

  const handleDeleteSelected = async () => {
    if(!confirm(`Delete ${selectedLeads.size} selected leads?`)) return;
    try {
      if (isGuest) {
        const currentLeads = guestStorage.getLeads();
        const updated = currentLeads.filter(l => !selectedLeads.has(l.id));
        guestStorage.saveLeads(updated);
        setSelectedLeads(new Set());
        showToast('Selected leads deleted successfully', 'success');
        return;
      }
      const deletePromises = Array.from(selectedLeads).map((id) => deleteDoc(doc(db!, 'leads', id as string)));
      await Promise.all(deletePromises);
      setSelectedLeads(new Set());
      showToast('Selected leads deleted successfully', 'success');
    } catch (error) {
      console.error("Error deleting leads", error);
      showToast('Failed to delete leads', 'error');
    }
  };

  const handleSaveLead = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser?.uid || (!db && !isGuest)) return;

    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    const leadData = {
      company: formData.get('company') as string,
      contactName: formData.get('contactName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      website: formData.get('website') as string || '',
      country: formData.get('country') as string || '',
      industry: formData.get('industry') as string || '',
      leadSource: formData.get('leadSource') as string || 'Manual Entry',
      status: formData.get('status') as Lead['status'],
      priority: formData.get('priority') as Lead['priority'],
      assignedTo: currentUser.displayName || currentUser.email || 'Unassigned',
      lastContact: editingLead?.lastContact || 'Never',
      nextFollowup: editingLead?.nextFollowup || 'Not set',
      userId: currentUser.uid,
    };

    try {
      if (isGuest) {
        const currentLeads = guestStorage.getLeads();
        if (editingLead) {
          const updated = currentLeads.map(l => l.id === editingLead.id ? { ...l, ...leadData } : l);
          guestStorage.saveLeads(updated);
          showToast('Lead updated successfully', 'success');
        } else {
          const newLead: Lead = {
            ...leadData,
            id: 'guest-lead-' + Date.now(),
            createdAt: { toMillis: () => Date.now() }
          };
          guestStorage.saveLeads([newLead, ...currentLeads]);
          showToast('Lead added successfully', 'success');
        }
        setIsAddModalOpen(false);
        setEditingLead(null);
        return;
      }

      if (editingLead) {
        await updateDoc(doc(db, 'leads', editingLead.id), leadData);
        showToast('Lead updated successfully', 'success');
      } else {
        await addDoc(collection(db, 'leads'), {
          ...leadData,
          createdAt: serverTimestamp()
        });
        showToast('Lead added successfully', 'success');
      }
      setIsAddModalOpen(false);
      setEditingLead(null);
    } catch (error) {
      console.error("Error saving lead:", error);
      showToast('Failed to save lead', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 relative">
        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className={cn(
                "fixed top-4 left-1/2 z-[100] flex items-center gap-2 px-4 py-3 rounded-xl border shadow-xl",
                toast.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              )}
            >
              {toast.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
              <span className="text-sm font-medium">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold leading-7 text-white sm:truncate sm:tracking-tight">
              Leads
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Manage and track your potential customers.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center gap-3">
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Plus className="h-4 w-4" />
              Add Lead
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#0F0F0F] p-4 rounded-2xl border border-white/5 ring-1 ring-white/5">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute inset-y-0 left-3 h-full w-4 text-neutral-500" />
            <input
              type="text"
              className="block w-full rounded-xl border-0 bg-white/5 py-2 pl-10 pr-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm leading-6 transition-colors hover:bg-white/10"
              placeholder="Search leads by name, company, or email..."
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm font-medium text-white ring-1 ring-inset ring-white/10 hover:bg-white/10 transition-colors w-full sm:w-auto justify-center">
              <Filter className="h-4 w-4" />
              Filter
            </button>
            {selectedLeads.size > 0 && (
              <button 
                onClick={handleDeleteSelected}
                className="inline-flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-400 ring-1 ring-inset ring-red-500/20 hover:bg-red-500/20 transition-colors w-full sm:w-auto justify-center"
              >
                <Trash2 className="h-4 w-4" />
                Delete Selected
              </button>
            )}
          </div>
        </div>

        {/* Table & Loading/Empty State */}
        <div className="bg-[#0F0F0F] rounded-2xl border border-white/5 ring-1 ring-white/5 overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400 space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              <p>Loading your leads...</p>
            </div>
          ) : leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <Plus className="h-8 w-8 text-neutral-500" />
              </div>
              <h3 className="text-lg font-medium text-white">No leads yet</h3>
              <p className="mt-1 text-sm text-neutral-400 max-w-sm">
                Get started by adding your first lead to track your potential customers.
              </p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add First Lead
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-white/5">
                  <thead className="bg-white/[0.02]">
                    <tr>
                      <th scope="col" className="relative px-7 sm:w-12 sm:px-6">
                        <input
                          type="checkbox"
                          className="absolute left-4 top-1/2 -mt-2 h-4 w-4 rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-600 focus:ring-offset-brand-dark cursor-pointer"
                          checked={leads.length > 0 && selectedLeads.size === leads.length}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th scope="col" className="py-3.5 pr-3 text-left text-xs font-semibold text-neutral-400 tracking-wider">Company & Contact</th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-400 tracking-wider">Status & Priority</th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-400 tracking-wider">Contact Info</th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-400 tracking-wider">Details</th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-400 tracking-wider">Activity</th>
                      <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 bg-transparent">
                    {leads.map((lead) => (
                      <tr 
                        key={lead.id} 
                        className={cn(
                          "transition-colors hover:bg-white/[0.02] group",
                          selectedLeads.has(lead.id) && "bg-blue-500/[0.02]"
                        )}
                      >
                        <td className="relative px-7 sm:w-12 sm:px-6">
                          {selectedLeads.has(lead.id) && (
                            <div className="absolute inset-y-0 left-0 w-0.5 bg-blue-500" />
                          )}
                          <input
                            type="checkbox"
                            className="absolute left-4 top-1/2 -mt-2 h-4 w-4 rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-600 focus:ring-offset-brand-dark cursor-pointer"
                            value={lead.id}
                            checked={selectedLeads.has(lead.id)}
                            onChange={() => handleSelectLead(lead.id)}
                          />
                        </td>
                        <td className="whitespace-nowrap py-4 pr-3 text-sm">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center text-lg font-bold text-white shadow-inner">
                              {lead.company.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <div className="font-semibold text-white">{lead.company}</div>
                              <div className="text-neutral-400 font-medium">{lead.contactName}</div>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                          <div className="flex flex-col gap-2 items-start">
                            <span className={cn("inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset", statusColors[lead.status] || statusColors['New'])}>
                              {lead.status}
                            </span>
                            <span className={cn("inline-flex items-center rounded-md px-2 py-1 text-xs font-medium", priorityColors[lead.priority] || priorityColors['Medium'])}>
                              {lead.priority} Priority
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-neutral-300">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <Mail className="h-3.5 w-3.5 text-neutral-500" />
                              <a href={`mailto:${lead.email}`} className="hover:text-blue-400 transition-colors truncate max-w-[150px]">{lead.email}</a>
                            </div>
                            {lead.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5 text-neutral-500" />
                                <span className="text-neutral-400">{lead.phone}</span>
                              </div>
                            )}
                            {lead.website && (
                              <div className="flex items-center gap-2">
                                <Globe className="h-3.5 w-3.5 text-neutral-500" />
                                <a href={`https://${lead.website}`} target="_blank" rel="noreferrer" className="text-neutral-400 hover:text-blue-400 transition-colors truncate max-w-[150px]">{lead.website}</a>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-neutral-400">
                          <div className="flex flex-col gap-1">
                            {lead.industry && <div><span className="text-neutral-500">Industry:</span> {lead.industry}</div>}
                            {lead.country && <div><span className="text-neutral-500">Country:</span> {lead.country}</div>}
                            <div><span className="text-neutral-500">Source:</span> {lead.leadSource || 'Manual Entry'}</div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-neutral-400">
                          <div className="flex flex-col gap-1">
                            <div><span className="text-neutral-500">Owner:</span> {lead.assignedTo}</div>
                            <div><span className="text-neutral-500">Last:</span> {lead.lastContact || 'Never'}</div>
                            <div><span className="text-neutral-500">Next:</span> {lead.nextFollowup || 'Not set'}</div>
                          </div>
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => setEditingLead(lead)}
                              className="p-1.5 rounded-lg bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(lead.id)}
                              className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.01] px-4 py-3 sm:px-6">
                <div className="flex flex-1 justify-between sm:hidden">
                  <button className="relative inline-flex items-center rounded-md border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">
                    Previous
                  </button>
                  <button className="relative ml-3 inline-flex items-center rounded-md border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-neutral-400">
                      Showing <span className="font-medium text-white">1</span> to <span className="font-medium text-white">{leads.length}</span> of{' '}
                      <span className="font-medium text-white">{leads.length}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                      <button className="relative inline-flex items-center rounded-l-md px-2 py-2 text-neutral-400 ring-1 ring-inset ring-white/10 hover:bg-white/5 focus:z-20 focus:outline-offset-0" disabled>
                        <span className="sr-only">Previous</span>
                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        aria-current="page"
                        className="relative z-10 inline-flex items-center bg-blue-600 px-4 py-2 text-sm font-semibold text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        1
                      </button>
                      <button className="relative inline-flex items-center rounded-r-md px-2 py-2 text-neutral-400 ring-1 ring-inset ring-white/10 hover:bg-white/5 focus:z-20 focus:outline-offset-0" disabled>
                        <span className="sr-only">Next</span>
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {(isAddModalOpen || editingLead) && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => { setIsAddModalOpen(false); setEditingLead(null); }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden ring-1 ring-white/5 max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between sticky top-0 bg-[#0A0A0A]/80 backdrop-blur-xl z-10">
                <h2 className="text-lg font-semibold text-white">
                  {editingLead ? 'Edit Lead' : 'Add New Lead'}
                </h2>
                <button 
                  onClick={() => { setIsAddModalOpen(false); setEditingLead(null); }}
                  className="text-neutral-400 hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="p-6">
                <form className="space-y-6" onSubmit={handleSaveLead}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Company</label>
                      <input 
                        type="text" 
                        name="company"
                        defaultValue={editingLead?.company || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Contact Name</label>
                      <input 
                        type="text" 
                        name="contactName"
                        defaultValue={editingLead?.contactName || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Email</label>
                      <input 
                        type="email" 
                        name="email"
                        defaultValue={editingLead?.email || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Phone</label>
                      <input 
                        type="text" 
                        name="phone"
                        defaultValue={editingLead?.phone || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Website</label>
                      <input 
                        type="text" 
                        name="website"
                        placeholder="e.g. stripe.com"
                        defaultValue={editingLead?.website || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Industry</label>
                      <input 
                        type="text" 
                        name="industry"
                        defaultValue={editingLead?.industry || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Country</label>
                      <input 
                        type="text" 
                        name="country"
                        defaultValue={editingLead?.country || ''}
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Source</label>
                      <input 
                        type="text" 
                        name="leadSource"
                        defaultValue={editingLead?.leadSource || ''}
                        placeholder="e.g. Inbound, Referral"
                        className="block w-full rounded-xl border-0 bg-white/5 py-2.5 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Status</label>
                      <select 
                        name="status"
                        defaultValue={editingLead?.status || 'New'}
                        className="block w-full rounded-xl border-0 bg-white/5 py-3 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10 [&>option]:bg-brand-dark"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Qualified">Qualified</option>
                        <option value="Proposal Sent">Proposal Sent</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-2">Priority</label>
                      <select 
                        name="priority"
                        defaultValue={editingLead?.priority || 'Medium'}
                        className="block w-full rounded-xl border-0 bg-white/5 py-3 px-4 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6 transition-colors hover:bg-white/10 [&>option]:bg-brand-dark"
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="pt-4 flex justify-end gap-3 border-t border-white/10 mt-6">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => { setIsAddModalOpen(false); setEditingLead(null); }}
                      className="rounded-xl bg-white/5 px-4 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-white/10 hover:bg-white/10 transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors disabled:opacity-50"
                    >
                      {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                      {editingLead ? 'Save Changes' : 'Add Lead'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
