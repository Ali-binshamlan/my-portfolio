import { Sheet, SheetTitle, SpecRow } from "../ui";

export default function Education() {
  return (
    <Sheet>
      <div className="max-w-4xl mx-auto w-full">
        <SheetTitle>Education</SheetTitle>
        <dl>
          <SpecRow label="Degree">Bachelor&apos;s Degree in Computer Engineering</SpecRow>
          <SpecRow label="University">Hadramout University</SpecRow>
          <SpecRow label="Country">Yemen</SpecRow>
          <SpecRow label="Graduated">2025</SpecRow>
        </dl>
      </div>
    </Sheet>
  );
}
