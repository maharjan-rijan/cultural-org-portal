import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import TextField from "@/components/form/TextField";
import TextAreaField from "@/components/form/TextAreaField";
import SelectField from "@/components/form/SelectField";
import GeoSelect, { clearBelow } from "@/components/form/GeoSelect";
import CheckboxField from "@/components/form/CheckboxField";
import FormAlert from "@/components/form/FormAlert";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import Stepper from "@/components/data/Stepper";
import Button from "@/components/ui/Button";
import { applyServerErrors } from "@/utils/apiErrors";
import { todayAd, todayBs } from "@/utils/bsDate";
import { buildSchema, defaultsFor } from "@/features/forms/buildSchema";
import { formsApi } from "@/features/forms/formsApi";
import { publicApi } from "@/api/admin";
import { fieldsOf, printSheet, stepLabel } from "@/features/forms/reviewUtils";
import ApplicationSheet from "@/features/forms/ApplicationSheet";
import SheetPreview from "@/features/forms/SheetPreview";
import { findDistrict, municipalityOptions } from "@/utils/nepalLocations";
import { cx } from "@/utils/cx";
import { todayIso, yearsAgoIso } from "@/utils/dateLimits";

const GEO_NAMES = {
  province: "province",
  district: "district",
  municipality: "municipality",
  ward: "ward",
};

const ageOf = (v) => {
  const d = new Date(v);
  if (!v || Number.isNaN(+d) || d >= new Date()) return "";
  const n = new Date();
  return (
    n.getFullYear() -
    d.getFullYear() -
    (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0)
  );
};

function FileField({ field, register, watch, error, savedPhoto }) {
  const file = watch(field.name)?.[0];
  const chosen = useMemo(
    () =>
      file?.type?.startsWith("image/") && field.accept.includes("image")
        ? URL.createObjectURL(file)
        : null,
    [file, field.accept],
  );
  const preview = chosen ?? (field.name === "photo" ? savedPhoto : null); // no new file: show the photo we already have
  const usingSaved = !chosen && field.name === "photo" && !!savedPhoto;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={field.name} className="text-sm font-semibold">
        {field.label}
        {usingSaved && " (optional)"}
      </label>
      <div className="flex items-center gap-4">
        {preview && (
          <img
            src={preview}
            alt="Selected photo preview"
            className="h-20 w-16 rounded-lg border border-line object-cover"
          />
        )}
        <input
          id={field.name}
          type="file"
          accept={field.accept}
          aria-invalid={!!error}
          {...register(field.name)}
          className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold"
        />
      </div>
      {error ? (
        <p role="alert" className="text-[13px] font-semibold text-link">
          {error}
        </p>
      ) : usingSaved ? (
        <p className="text-[13px] text-muted">
          This is the photo we already have for you. Choose a file only if you
          want to replace it.
        </p>
      ) : (
        field.hint && <p className="text-[13px] text-muted">{field.hint}</p>
      )}
    </div>
  );
}

/** Step-by-step form built from formsConfig: one step per section, then Review. */
export default function DynamicForm({
  type,
  form: baseForm,
  onDone,
  initial,
  savedPhoto,
}) {
  // Branch picker: district -> branches in that district -> local levels (municipalities) of that district.
  // The chosen "branch" value is the branch id. All options come from the server's branch list.
  const branches = useQuery({
    queryKey: ["public-branches"],
    queryFn: publicApi.branches,
    staleTime: 10 * 60 * 1000,
  });
  const branchList = branches.data ?? [];
  const branchDistricts = useMemo(
    () =>
      [...new Set(branchList.map((b) => b.district))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [branchList],
  );

  // Full option lists (used for the review and print views). The live, filtered lists are built in render().
  const form = useMemo(() => {
    const byStep = {
      district: [
        {
          value: "",
          label: branches.isPending ? "Loading branches..." : "Select district",
        },
        ...branchDistricts.map((d) => ({ value: d, label: d })),
      ],
      branch: [
        { value: "", label: "Select branch" },
        ...branchList.map((b) => ({ value: String(b.id), label: b.name })),
      ],
    };
    return {
      ...baseForm,
      sections: baseForm.sections.map((s) => ({
        ...s,
        fields: s.fields.map((f) =>
          f.branchStep && byStep[f.branchStep]
            ? { ...f, options: byStep[f.branchStep] }
            : f,
        ),
      })),
    };
  }, [baseForm, branchList, branchDistricts, branches.isPending]);

  const schema = useMemo(
    () => buildSchema(form, { hasSavedPhoto: !!savedPhoto }),
    [form, savedPhoto],
  );
  const sheetRef = useRef(null);
  const labels = useMemo(
    () => [...form.sections.map(stepLabel), "Review"],
    [form],
  );
  const last = labels.length - 1; // Review
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(null);
  const top = useRef(null);
  const moved = useRef(false);
  const {
    register,
    control,
    handleSubmit,
    watch,
    trigger,
    getValues,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { ...defaultsFor(form), ...initial },
  });

  // A prefilled branch (executive form) also needs its district selected.
  useEffect(() => {
    const id = getValues("branch");
    if (id && !getValues("branch_district")) {
      const b = branchList.find((x) => String(x.id) === id);
      if (b) setValue("branch_district", b.district);
    }
  }, [branchList, getValues, setValue]);

  const [pickedDistrict, pickedBranch] = [
    watch("branch_district"),
    watch("branch"),
  ];
  const chosenBranch = branchList.find((b) => String(b.id) === pickedBranch);
  const chosenPlace = chosenBranch
    ? findDistrict(chosenBranch.district, chosenBranch.province)
    : null;
  const branchLabel = chosenBranch
    ? `${chosenBranch.name} (${chosenBranch.district})`
    : "";
  // A field with disabledWhen: { field, value } is switched off (and emptied) while that other field has that value,
  // for example the spouse name while the marital status is Single.
  const switchRules = useMemo(
    () => form.sections.flatMap((s) => s.fields).filter((x) => x.disabledWhen),
    [form],
  );
  // A field with sameAs: { flag, source } copies another field and is locked while the checkbox `flag` is ticked
  // (Current address = Permanent address). Untick it and the person can type their own.
  const sameRules = useMemo(
    () => form.sections.flatMap((s) => s.fields).filter((x) => x.sameAs),
    [form],
  );
  // lock: "always", or "filled" = switched off because the member's profile already gave this value (name, parents, ID, branch...).
  const isLocked = (f) =>
    f.lock === "always" ||
    (f.lock === "filled" &&
      !!(initial?.[f.name] || (f.name === "branch_district" && initial?.branch)));
  const isOff = (f) =>
    (!!f.disabledWhen && watch(f.disabledWhen.field) === f.disabledWhen.value) ||
    (!!f.sameAs && !!watch(f.sameAs.flag));
  const ruleTriggers = switchRules
    .map((x) => watch(x.disabledWhen.field))
    .join("|");
  useEffect(() => {
    switchRules.forEach((x) => {
      if (watch(x.disabledWhen.field) === x.disabledWhen.value)
        setValue(x.name, "", { shouldValidate: false });
    });
  }, [ruleTriggers]); // eslint-disable-line react-hooks/exhaustive-deps

  const sameKey = sameRules
    .map((x) => `${watch(x.sameAs.flag)}|${watch(x.sameAs.source)}`)
    .join("~");
  useEffect(() => {
    sameRules.forEach((x) => {
      if (getValues(x.sameAs.flag))
        setValue(x.name, getValues(x.sameAs.source) ?? "", { shouldValidate: true });
    });
  }, [sameKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const geoParents = {
    province: watch("province"),
    district: watch("district"),
    municipality: watch("municipality"),
  };

  useEffect(() => {
    if (moved.current)
      top.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    moved.current = true;
  }, [step]);

  const send = useMutation({
    mutationFn: (values) => formsApi.submit(type, form.prefix, values),
    onSuccess: (data) =>
      onDone({
        reference: data.reference,
        email: pending?.email,
        // what the success page needs to show the same sheet again, now with the generated Application No.
        sheet: {
          form,
          values: { ...pending },
          branchLabel,
          photoFile: pending?.photo?.[0],
          photoUrl: savedPhoto,
        },
      }),
    onError: (err) => {
      setPending(null);
      applyServerErrors(err, setError);
      // The Review page has no inputs, so take the person to the first step with a server message and say so at the top.
      const bad = Object.keys(err?.response?.data?.errors ?? {});
      const i = form.sections.findIndex((s) => fieldsOf(s).some((f) => bad.includes(f.name)));
      if (i >= 0) setStep(i);
      if (err?.response?.status === 422)
        setError("root.server", {
          type: "server",
          message: bad.length
            ? "Please correct the highlighted fields. " + (err.response.data.errors[bad[0]]?.[0] ?? "")
            : err.response.data?.message ?? "Please check your answers.",
        });
      else if (err?.response?.status === 429)
        setError("root.server", { type: "server", message: "Too many attempts. Please wait a few minutes and try again." });
      requestAnimationFrame(() => top.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
    },
  });

  const next = async () => {
    if (await trigger(fieldsOf(form.sections[step]).map((f) => f.name)))
      setStep(step + 1);
  };
  const save = handleSubmit(setPending, (errs) => {
    const i = form.sections.findIndex((s) =>
      fieldsOf(s).some((f) => errs[f.name]),
    );
    if (i >= 0) setStep(i); // go to the first step that still has a problem
    else
      setError("root.server", {
        type: "validation",
        message: "Some answers are missing or invalid: " + Object.keys(errs).join(", "),
      });
    requestAnimationFrame(() => top.current?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  });

  // District, then branch (only that district's branches), then level (only the municipalities of the branch's district).
  const branchStep = (f, err) => {
    let options = f.options;
    let disabled = false;
    let onPick = (v, change) => change(v);
    if (f.branchStep === "branch") {
      options = [
        {
          value: "",
          label: pickedDistrict ? "Select branch" : "Select district first",
        },
        ...branchList
          .filter((b) => b.district === pickedDistrict)
          .map((b) => ({ value: String(b.id), label: b.name })),
      ];
      disabled = !pickedDistrict;
      onPick = (v, change) => {
        change(v);
        setValue("level", "");
      };
    } else if (f.branchStep === "district") {
      onPick = (v, change) => {
        change(v);
        setValue("branch", "");
        setValue("level", "");
      };
    } else {
      disabled = !chosenBranch;
      options = chosenPlace
        ? municipalityOptions(chosenPlace.province, chosenPlace.district)
        : [{ value: "", label: "Select branch first" }];
      options = [
        {
          ...options[0],
          label: chosenBranch ? "Select level" : "Select branch first",
        },
        ...options.slice(1),
      ];
      // A branch whose district is not in the Nepal list: let the person type the level.
      if (chosenBranch && !chosenPlace)
        return <TextField label={f.label} error={err} {...register(f.name)} />;
    }
    return (
      <Controller
        control={control}
        name={f.name}
        render={({ field }) => (
          <SelectField
            label={f.label}
            value={field.value}
            error={err}
            disabled={disabled || isLocked(f)}
            options={options}
            onChange={(v) => onPick(v, field.onChange)}
          />
        )}
      />
    );
  };

  const render = (f) => {
    const wide = f.wide || ["textarea", "note", "checkbox"].includes(f.type);
    const err = errors[f.name]?.message;
    let el;
    if (f.type === "note") el = <p className="text-sm text-muted">{f.text}</p>;
    else if (f.type === "file")
      el = (
        <FileField
          field={f}
          register={register}
          watch={watch}
          error={err}
          savedPhoto={savedPhoto}
        />
      );
    else if (f.geo) {
      el = (
        <Controller
          control={control}
          name={f.name}
          render={({ field }) => (
            <GeoSelect
              level={f.geo}
              label={f.label}
              value={field.value}
              error={err}
              {...geoParents}
              onChange={(v) => {
                field.onChange(v);
                clearBelow(f.geo, setValue, GEO_NAMES);
              }}
            />
          )}
        />
      );
    } else if (f.branchStep) el = branchStep(f, err);
    else if (f.type === "select")
      el = (
        <Controller
          control={control}
          name={f.name}
          render={({ field }) => (
            <SelectField
              label={f.label}
              value={field.value}
              onChange={field.onChange}
              disabled={isLocked(f)}
              options={f.options}
            />
          )}
        />
      );
    else if (f.type === "textarea")
      el = (
        <TextAreaField
          label={f.label}
          rows={3}
          error={err}
          {...register(f.name)}
        />
      );
    else if (f.type === "checkbox")
      el = (
        <CheckboxField error={err} {...register(f.name)}>
          {f.label}
        </CheckboxField>
      );
    else
      el = (
        <TextField
          label={f.label}
          type={f.type}
          inputMode={f.type === "number" ? "numeric" : undefined}
          hint={
            f.age && ageOf(watch(f.name)) !== ""
              ? `उमेर / Age: ${ageOf(watch(f.name))}`
              : undefined
          }
          error={err}
          disabled={isOff(f) || isLocked(f)}
          max={
            f.minAge
              ? yearsAgoIso(f.minAge)
              : f.age || f.noFuture
                ? todayIso()
                : undefined
          }
          {...register(f.name)}
        />
      );
    return (
      <div key={f.name} className={cx(wide && "sm:col-span-2")}>
        {el}
      </div>
    );
  };

  const nav = "flex flex-wrap gap-3 border-t border-line pt-6";
  const prev = (
    <Button size="md" variant="outline" onClick={() => setStep(step - 1)}>
      Previous
    </Button>
  );

  return (
    <form
      ref={top}
      onSubmit={(e) => {
        e.preventDefault();
        if (step === last) save();
        else next();
      }}
      noValidate
      className="flex scroll-mt-6 flex-col gap-6"
    >
      <FormAlert message={errors.root?.server?.message} />
      <Stepper labels={labels} current={step} onSelect={setStep} />
      <p translate="no" className="rounded-xl bg-soft px-4 py-3 text-sm">
        Date / मिति: <strong>{todayBs()} BS</strong> · {todayAd()} — the
        application number is given when you save.
      </p>

      {/* All steps stay mounted (hidden) so values and uploaded files are kept while moving around. */}
      {form.sections.map((s, i) => (
        <fieldset
          key={s.title}
          className={cx("flex-col gap-5", i === step ? "flex" : "hidden")}
        >
          <legend className="mb-1 w-full border-b border-line pb-2 font-head text-xl font-bold">
            {s.title}
          </legend>
          {s.note && (
            <p className="whitespace-pre-line leading-relaxed text-muted">
              {s.note}
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            {s.fields.map(render)}
          </div>
        </fieldset>
      ))}
      {step === last && (
        <div className="flex flex-col gap-4">
          <p className="text-muted">
            Check your application. Use Previous to change anything, then Save.
            The Application No. is generated by the system when you save. / कृपया
            विवरण जाँच गर्नुहोस्।
          </p>
          <SheetPreview>
            <ApplicationSheet
              ref={sheetRef}
              form={form}
              values={getValues()}
              branchLabel={branchLabel}
              photoFile={getValues("photo")?.[0]}
              photoUrl={savedPhoto}
              sealLabel={
                type === "executive"
                  ? "Central Office Seal"
                  : "Branch Office Seal"
              }
            />
          </SheetPreview>
        </div>
      )}

      <p className="text-sm text-muted">
        महत्त्वपूर्ण: प्रमाणीकरणका लागि नजिकैको शाखा कार्यालयमा सम्पर्क गर्नुहोस्। / Please
        visit your nearest branch office for verification.
      </p>

      <div className={nav}>
        {step > 0 && prev}
        {step < last - 1 && (
          <Button size="md" onClick={next}>
            Next
          </Button>
        )}
        {step === last - 1 && (
          <Button size="md" onClick={next}>
            Review
          </Button>
        )}
        {step === last && (
          <>
            <Button
              size="md"
              variant="outline"
              onClick={() => printSheet(sheetRef.current, form.title)}
            >
              Download PDF
            </Button>
            <Button size="md" disabled={send.isPending} onClick={save}>
              {send.isPending ? "Saving..." : "Save"}
            </Button>
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!pending}
        title="Save this application?"
        confirmLabel={send.isPending ? "Saving..." : "Save"}
        text="Your application will be submitted and you cannot edit it afterwards. You can download it as a PDF first."
        onConfirm={() => send.mutate(pending)}
        onClose={() => !send.isPending && setPending(null)}
      />
    </form>
  );
}
