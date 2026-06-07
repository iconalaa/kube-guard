import { NodeProps } from 'reactflow'
import { AttackNodeData } from '@/types'
import { BaseNode } from './base-node'
import { Globe, ArrowRightLeft, Network, Box, Server, Key, Database, User, Shield } from 'lucide-react'

const s = 18

export function InternetNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Globe size={s} />} color="#64748b" selected={selected} />
}

export function IngressNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<ArrowRightLeft size={s} />} color="#06b6d4" selected={selected} />
}

export function ServiceNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Network size={s} />} color="#8b5cf6" selected={selected} />
}

export function PodNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Box size={s} />} color="#10b981" selected={selected} />
}

export function K8sNodeNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Server size={s} />} color="#f97316" selected={selected} />
}

export function SecretNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Key size={s} />} color="#eab308" selected={selected} />
}

export function DatabaseNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Database size={s} />} color="#3b82f6" selected={selected} />
}

export function UserNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<User size={s} />} color="#64748b" selected={selected} />
}

export function ServiceAccountNode({ data, selected }: NodeProps<AttackNodeData>) {
  return <BaseNode data={data} icon={<Shield size={s} />} color="#ef4444" selected={selected} />
}
