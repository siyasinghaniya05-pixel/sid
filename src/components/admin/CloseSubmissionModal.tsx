"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { InternshipOutcome, SubmissionType } from "@/types/database";
import { sanitizeText } from "@/lib/validation";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormField";

interface CloseSubmissionModalProps {
  open: boolean;
  submissionType: SubmissionType;
  submissionLabel: string;
  defaultConfirmedDate?: string;
  defaultOutcomeTag?: InternshipOutcome;
  submitting: boolean;
  onConfirm: (payload: {
    closing_note: string;
    confirmed_date?: string;
    outcome_tag?: InternshipOutcome;
  }) => void;
  onCancel: () => void;
}

export function CloseSubmissionModal({
  open,
  submissionType,
  submissionLabel,
  defaultConfirmedDate = "",
  defaultOutcomeTag = "",
  submitting,
  onConfirm,
  onCancel,
}: CloseSubmissionModalProps) {
  const [closingNote, setClosingNote] = useState("");
  const [confirmedDate, setConfirmedDate] = useState(defaultConfirmedDate);
  const [outcomeTag, setOutcomeTag] =
    useState<InternshipOutcome>(defaultOutcomeTag);
  const [noteError, setNoteError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const clean = sanitizeText(closingNote);
    if (clean.length > 500) {
      setNoteError("Closing note cannot exceed 500 characters");
      return;
    }
    setNoteError("");
    onConfirm({
      closing_note: clean,
      confirmed_date:
        submissionType === "workshop_booking" ? confirmedDate : undefined,
      outcome_tag:
        submissionType === "internship_application" ? outcomeTag : undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={`Close ${submissionLabel}?`}
      subtitle="CONFIRM CLOSURE"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submissionType === "workshop_booking" && (
          <FormField
            label="Confirmed Date (optional)"
            htmlFor="close-confirmed-date"
            alwaysFloat
            hint="Record the final locked workshop date if scheduled."
          >
            <Input
              id="close-confirmed-date"
              type="date"
              value={confirmedDate}
              onChange={(e) => setConfirmedDate(e.target.value)}
            />
          </FormField>
        )}

        {submissionType === "internship_application" && (
          <FormField
            label="Outcome Tag (optional)"
            htmlFor="close-outcome-tag"
            alwaysFloat
          >
            <Select
              id="close-outcome-tag"
              value={outcomeTag}
              onChange={(e) =>
                setOutcomeTag(e.target.value as InternshipOutcome)
              }
            >
              <option value="">No outcome tag</option>
              <option value="Selected">Selected</option>
              <option value="Not selected">Not selected</option>
              <option value="On hold">On hold</option>
            </Select>
          </FormField>
        )}

        <FormField
          label="Closing Note (optional)"
          htmlFor="close-note"
          alwaysFloat
          error={noteError}
          hint={`${closingNote.trim().length} / 500 characters`}
        >
          <Textarea
            id="close-note"
            rows={3}
            maxLength={500}
            value={closingNote}
            hasError={!!noteError}
            onChange={(e) => setClosingNote(e.target.value)}
            placeholder="Optional resolution summary for internal tracking..."
          />
        </FormField>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline-dark"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Close submission</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
