'use client'

import { SelectField, TextField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { DAMAGE_TYPES, RANGES } from '@/domain/rules/reference-data'
import type { CharacterAttack, CreatureAttack } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'
import { IntInput, OptionalIntInput } from './int-input'

const MAX_ATTACKS = 20

type AttackFieldsProps<A extends CreatureAttack | CharacterAttack> = {
  attacks: A[]
  onChange: (attacks: A[]) => void
  // Creatures attack with Body or Mind and Melee, Guns or Other; characters with
  // S.P.E.C.I.A.L. and their skills.
  attributes: readonly A['attribute'][]
  skills: readonly A['skill'][]
  newAttack: () => A
  // The TN the rules give: the attribute plus the skill.
  targetFor: (attack: A) => number
}

// The NPC's attacks. Choosing the attribute or skill works the TN out again; the
// GM can still type the book's number over it.
export function AttackFields<A extends CreatureAttack | CharacterAttack>({
  attacks,
  onChange,
  attributes,
  skills,
  newAttack,
  targetFor,
}: AttackFieldsProps<A>) {
  function update(index: number, attack: A) {
    onChange(attacks.map((other, i) => (i === index ? attack : other)))
  }

  function add() {
    const attack = newAttack()
    onChange([...attacks, { ...attack, tn: targetFor(attack) }])
  }

  return (
    <FormSection title="Attacks">
      {attacks.length === 0 && <p className="text-sm text-zinc-500">No attacks yet.</p>}

      {attacks.map((attack, index) => {
        const rulesTn = targetFor(attack)
        // Attribute and skill changes move the TN with them.
        const withTarget = (changed: A) => update(index, { ...changed, tn: targetFor(changed) })

        return (
          // Attacks have no id, and only this list changes them.
          <div key={index} className="space-y-3 rounded border border-zinc-800 p-3">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <TextField
                  label="Attack"
                  value={attack.name}
                  maxLength={100}
                  required
                  onChange={(name) => update(index, { ...attack, name })}
                />
              </div>
              <button
                type="button"
                onClick={() => onChange(attacks.filter((_, i) => i !== index))}
                className={buttonVariants.danger}
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <SelectField
                label="Attribute"
                value={attack.attribute}
                options={attributes}
                onChange={(attribute) => {
                  if (attribute) withTarget({ ...attack, attribute })
                }}
              />
              <SelectField
                label="Skill"
                value={attack.skill}
                options={skills}
                onChange={(skill) => {
                  if (skill) withTarget({ ...attack, skill })
                }}
              />
              <IntInput
                label="TN"
                value={attack.tn}
                hint={attack.tn === rulesTn ? undefined : `Rules: ${rulesTn}`}
                onChange={(tn) => update(index, { ...attack, tn })}
              />
              <IntInput
                label="Damage (CD)"
                value={attack.damage}
                onChange={(damage) => update(index, { ...attack, damage })}
              />
              <SelectField
                label="Damage type"
                value={attack.damageType}
                options={DAMAGE_TYPES}
                onChange={(damageType) => {
                  if (damageType) update(index, { ...attack, damageType })
                }}
              />
              <SelectField
                label="Range"
                value={attack.range ?? ''}
                options={RANGES}
                emptyLabel="None (melee)"
                onChange={(range) => update(index, { ...attack, range: range || null })}
              />
              <OptionalIntInput
                label="Fire rate"
                value={attack.fireRate}
                onChange={(fireRate) => update(index, { ...attack, fireRate })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Damage effects"
                value={attack.effects}
                maxLength={200}
                onChange={(effects) => update(index, { ...attack, effects })}
              />
              <TextField
                label="Qualities"
                value={attack.qualities}
                maxLength={200}
                onChange={(qualities) => update(index, { ...attack, qualities })}
              />
            </div>
          </div>
        )
      })}

      {attacks.length < MAX_ATTACKS && (
        <button type="button" onClick={add} className={buttonVariants.secondary}>
          Add attack
        </button>
      )}
    </FormSection>
  )
}
