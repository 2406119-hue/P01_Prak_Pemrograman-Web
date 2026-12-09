export default function Field({label,as:As='input',children,...p}){return <label className="block text-sm font-medium">{label}<As className="field mt-1 font-normal" {...p}>{children}</As></label>}
