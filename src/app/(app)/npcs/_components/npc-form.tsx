'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { TextAreaField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { characterAttackTarget, creatureAttackTarget, npcWarnings } from '@/domain/rules/npc-stats'
import {
  CREATURE_ATTRIBUTES,
  CREATURE_SKILLS,
  SKILL_NAMES,
  SPECIAL_KEYS,
  type NpcKind,
} from '@/domain/rules/reference-data'
import { npcSchema, type Npc } from '@/domain/schema/npc.schema'
import { createNpcAction, updateNpcAction } from '../_actions/npc-actions'
import { newCharacterAttack, newCreatureAttack, switchKind } from '../_utils/npc-defaults'
import { AttackFields } from './attack-fields'
import { CharacterFields } from './character-fields'
import { CreatureFields } from './creature-fields'
import { DerivedFields } from './derived-fields'
import { FormSection } from './form-section'
import { NamedTextFields } from './named-text-fields'
import { NpcBasicsFields } from './npc-basics-fields'
import { NpcWarnings } from './npc-warnings'
import { ResistanceFields } from './resistance-fields'

type NpcFormProps = {
  initial: Npc
  // Set when editing an NPC; left out on the New NPC form.
  npcId?: string
}

// Where a problem is, in words: "attacks 2 name" rather than "attacks.1.name".
function describeIssue(path: PropertyKey[], message: string): string {
  const place = path
    .map((part) => (typeof part === 'number' ? String(part + 1) : String(part)))
    .join(' ')
  return place ? `${place}: ${message}` : message
}

// The stat block form, for a new NPC or to edit one. Everything is kept here
// until Save; the parts below each change their own piece of it.
export function NpcForm({ initial, npcId }: NpcFormProps) {
  const router = useRouter()
  const [npc, setNpc] = useState<Npc>(initial)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const isNew = npcId === undefined

  function changeKind(kind: NpcKind) {
    if (kind === npc.kind) return
    if (
      npc.attacks.length > 0 &&
      !window.confirm("Changing kind removes this NPC's attacks. Change it anyway?")
    ) {
      return
    }
    setNpc(switchKind(npc))
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // The same check the server makes, so mistakes show up without a round trip.
    const parsed = npcSchema.safeParse(npc)
    if (!parsed.success) {
      const issue = parsed.error.issues[0]
      setError(issue ? describeIssue(issue.path, issue.message) : 'Something is invalid')
      return
    }

    setError(null)
    startTransition(async () => {
      // A new NPC's page opens once it's saved, so only errors come back.
      if (isNew) {
        const result = await createNpcAction(parsed.data)
        setError(result.error)
        return
      }

      const result = await updateNpcAction({ id: npcId, statBlock: parsed.data })
      if (result.error) {
        setError(result.error)
        return
      }
      router.push(`/npcs/${npcId}`)
    })
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <NpcBasicsFields npc={npc} onChange={setNpc} onKindChange={isNew ? changeKind : undefined} />

      {npc.kind === 'creature' ? (
        <CreatureFields creature={npc} onChange={setNpc} />
      ) : (
        <CharacterFields character={npc} onChange={setNpc} />
      )}

      <DerivedFields npc={npc} onChange={setNpc} />
      <ResistanceFields
        resistances={npc.resistances}
        onChange={(resistances) => setNpc({ ...npc, resistances })}
      />

      {npc.kind === 'creature' ? (
        <AttackFields
          attacks={npc.attacks}
          onChange={(attacks) => setNpc({ ...npc, attacks })}
          attributes={CREATURE_ATTRIBUTES}
          skills={CREATURE_SKILLS}
          newAttack={newCreatureAttack}
          targetFor={(attack) => creatureAttackTarget(npc, attack)}
        />
      ) : (
        <AttackFields
          attacks={npc.attacks}
          onChange={(attacks) => setNpc({ ...npc, attacks })}
          attributes={SPECIAL_KEYS}
          skills={SKILL_NAMES}
          newAttack={newCharacterAttack}
          targetFor={(attack) => characterAttackTarget(npc, attack)}
        />
      )}

      <NamedTextFields
        title="Special abilities"
        itemName="ability"
        items={npc.abilities}
        onChange={(abilities) => setNpc({ ...npc, abilities })}
        max={30}
      />
      <NamedTextFields
        title="Inventory"
        itemName="item"
        items={npc.inventory}
        onChange={(inventory) => setNpc({ ...npc, inventory })}
        max={50}
      />

      <FormSection title="GM notes">
        <TextAreaField
          label="Only you see these"
          value={npc.notes}
          onChange={(notes) => setNpc({ ...npc, notes })}
          maxLength={5000}
          rows={4}
        />
      </FormSection>

      <NpcWarnings warnings={npcWarnings(npc)} />

      <div className="flex items-center gap-3">
        <button type="submit" disabled={isPending} className={buttonVariants.primary}>
          {isPending ? 'Saving...' : 'Save NPC'}
        </button>
        <Link href={isNew ? '/npcs' : `/npcs/${npcId}`} className={buttonVariants.secondary}>
          Cancel
        </Link>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}
