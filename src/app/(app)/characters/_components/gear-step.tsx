// Gear gets a real editor on the character sheet, so creation skips it for now.
export function GearStep() {
  return (
    <div className="space-y-2">
      <p className="text-zinc-300">
        Weapons, armor and items are added from your character sheet once creation is finished.
      </p>
      <p className="text-sm text-zinc-500">Ask your GM what starting gear your origin gets.</p>
    </div>
  )
}
