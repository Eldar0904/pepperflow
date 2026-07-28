import { useEffect, useState } from 'react'
import { Plus, Upload, Bot } from 'lucide-react'
import { Button, toast } from '@/components/ui'
import { EmptyState, LoadingPage } from '@/components/common'
import { ConfirmDialog } from '@/features/chat/ConfirmDialog'
import { AgentCard } from './AgentCard'
import { AgentEditor } from './AgentEditor'
import { useAgentStore } from './use-agents'
import type { AgentPersona } from '@shared/schemas/agent.schema'

/**
 * Top-level Agent Manager view.
 * Lists all agents with toggle/edit/delete, plus create/import actions.
 */
export function AgentManager() {
  const { agents, loading, fetch, toggleAgent, deleteAgent } = useAgentStore()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingAgent, setEditingAgent] = useState<AgentPersona | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  useEffect(() => {
    fetch()
  }, [])

  const handleEdit = (id: string) => {
    const agent = agents.find((a) => a.id === id)
    if (agent?.readOnly) {
      toast('info', 'Built-in agents are read-only')
      return
    }
    if (agent) {
      setEditingAgent(agent)
      setEditorOpen(true)
    }
  }

  const handleCreate = () => {
    setEditingAgent(null)
    setEditorOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const agent = agents.find((a) => a.id === deleteTarget)
    await deleteAgent(deleteTarget)
    setDeleteTarget(null)
    toast('info', `Agent "${agent?.name}" deleted`)
  }

  const handleToggle = async (id: string) => {
    await toggleAgent(id)
    const agent = agents.find((a) => a.id === id)
    toast('success', `${agent?.name} ${agent?.active ? 'deactivated' : 'activated'}`)
  }

  const handleImport = async () => {
    // TODO: File dialog to import .json agent config
    toast('info', 'Import coming soon — drop a .json agent config file')
  }

  if (loading) return <LoadingPage />

  return (
    <div className="flex flex-col h-full">
      {/* Action bar */}
      <div className="flex items-center justify-end gap-2 px-5 py-3 border-b border-border">
        <Button variant="secondary" size="sm" onClick={handleImport}>
          <Upload size={14} />
          Import
        </Button>
        <Button size="sm" onClick={handleCreate}>
          <Plus size={14} />
          New Agent
        </Button>
      </div>

      {/* Agent list */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {agents.length === 0 ? (
          <EmptyState
            icon={Bot}
            title="No agents configured"
            description="Add specialized agents to enhance your daily briefings with different perspectives."
            action={{ label: '+ Create Agent', onClick: handleCreate }}
          />
        ) : (
          <div className="space-y-3">
            {agents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onToggle={handleToggle}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteTarget(id)}
              />
            ))}

            {/* "Create more" hint */}
            <button
              onClick={handleCreate}
              className="w-full py-4 rounded-lg border-2 border-dashed border-border text-body-sm text-foreground-muted hover:border-accent hover:text-accent transition-colors"
            >
              + Create a custom agent or import from .json
            </button>
          </div>
        )}
      </div>

      {/* Editor panel */}
      <AgentEditor
        agent={editingAgent}
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false)
          setEditingAgent(null)
        }}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete agent?"
        description="This agent won't contribute to briefings anymore. This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
