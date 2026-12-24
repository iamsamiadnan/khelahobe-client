"use client";

import { useRouter } from "nextjs-toploader/app";
import { useEffect, useState } from "react";
import { api, ApiError, type Turf } from "@/lib/api";
import { capitalize, formatHour } from "@/lib/format";
import { imageSchema, imageTypes, parseForm, turfSchema } from "@/lib/schemas";
import { useFocusInvalid } from "@/lib/use-focus-invalid";
import { Alert } from "./alert";
import { Button } from "./button";
import { Field } from "./field";
import { TurfImage } from "./turf-image";

const sports = ["football", "cricket", "badminton"].map((sport) => ({
  value: sport,
  label: capitalize(sport),
}));

const hourOptions = (first: number) =>
  Array.from({ length: 24 }, (_, index) => {
    const hour = first + index;
    return {
      value: String(hour),
      label: hour === 24 ? "12 AM (midnight)" : formatHour(hour),
    };
  });

// Adds a turf, or edits the one passed in
type Props = { turf?: Turf };

export function TurfForm({ turf }: Props) {
  const router = useRouter();
  // The query holds the list's filters, carried here and back
  const toList = () => router.push(`/dashboard/owner/turfs${window.location.search}`);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<{ file: File; url: string }>();
  const [removed, setRemoved] = useState(false);
  const [imageError, setImageError] = useState<string>();
  // Changing the key empties the file input
  const [inputKey, setInputKey] = useState(0);
  const formRef = useFocusInvalid(error);

  const previewUrl = picked?.url ?? (removed ? null : (turf?.imageUrl ?? null));

  // Frees the preview once it is replaced or the form closes
  useEffect(() => {
    const url = picked?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [picked]);

  function pickImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const result = file && imageSchema.safeParse(file);
    setImageError(result?.error?.issues[0].message);
    if (result?.success) {
      setPicked({ file: result.data, url: URL.createObjectURL(result.data) });
    } else {
      setPicked(undefined);
      if (file) setInputKey((key) => key + 1);
    }
  }

  function removeImage() {
    setPicked(undefined);
    setRemoved(true);
    setImageError(undefined);
    setInputKey((key) => key + 1);
  }

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    try {
      parseForm(turfSchema, Object.fromEntries(body));
      if (picked) body.set("image", picked.file);
      // The API accepts removeImage only when editing
      else if (removed && turf?.imageUrl) body.set("removeImage", "true");
      await api(turf ? `/turfs/${turf.id}` : "/turfs", turf ? "PATCH" : "POST", body);
      toList();
    } catch (failure) {
      setError(failure as ApiError);
      setBusy(false);
    }
  }

  const fieldErrors = error?.errors ?? {};

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="grid max-w-4xl items-start gap-6 lg:grid-cols-2"
    >
      {/* First in the markup so it sits on top when the columns stack */}
      <div className="space-y-3 lg:col-start-2 lg:row-start-1">
        <TurfImage key={previewUrl} src={previewUrl} name="Selected turf image" />
        <Field
          key={inputKey}
          label="Image (JPG, PNG or WebP, up to 2 MB)"
          type="file"
          accept={imageTypes.join(",")}
          onChange={pickImage}
          error={imageError ?? fieldErrors.image}
        />
        {previewUrl && (
          <Button variant="secondary" onClick={removeImage}>
            Remove image
          </Button>
        )}
      </div>
      <div className="space-y-4 lg:col-start-1 lg:row-start-1">
        <Field
          label="Name"
          name="name"
          placeholder="e.g. Kick Off Arena"
          autoFocus
          required
          maxLength={100}
          defaultValue={turf?.name}
          error={fieldErrors.name}
        />
        <Field
          label="Sport"
          name="sport"
          options={sports}
          required
          defaultValue={turf?.sport ?? "football"}
          error={fieldErrors.sport}
        />
        <Field
          label="City"
          name="city"
          placeholder="e.g. Dhaka"
          required
          maxLength={100}
          defaultValue={turf?.city}
          error={fieldErrors.city}
        />
        <Field
          label="Address"
          name="address"
          placeholder="e.g. Road 11, Banani"
          required
          maxLength={200}
          defaultValue={turf?.address}
          error={fieldErrors.address}
        />
        <Field
          label="Price per hour (৳)"
          name="pricePerHour"
          type="number"
          inputMode="numeric"
          min={1}
          placeholder="e.g. 1500"
          required
          defaultValue={turf?.pricePerHour}
          error={fieldErrors.pricePerHour}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Opens"
            name="openHour"
            options={hourOptions(0)}
            required
            defaultValue={turf?.openHour ?? 6}
            error={fieldErrors.openHour}
          />
          <Field
            label="Closes"
            name="closeHour"
            options={hourOptions(1)}
            required
            defaultValue={turf?.closeHour ?? 22}
            error={fieldErrors.closeHour}
          />
        </div>
        <Field
          label="Description"
          name="description"
          rows={4}
          placeholder="Surface, size, facilities"
          maxLength={1000}
          defaultValue={turf?.description}
          error={fieldErrors.description}
        />
      </div>
      <div className="space-y-4 lg:col-span-2">
        {error && Object.keys(fieldErrors).length === 0 && <Alert message={error.message} />}
        <div className="flex gap-2">
          <Button type="submit" loading={busy}>
            Save
          </Button>
          <Button variant="secondary" onClick={toList}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}
