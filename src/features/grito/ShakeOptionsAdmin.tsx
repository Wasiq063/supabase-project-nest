import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { shakeOptionsKey, useShakeOptions, type ShakeOption } from "./pilot";

export function ShakeOptionsAdmin() {
  const options = useShakeOptions();
  return (
    <section className="grid gap-4" aria-labelledby="shake-options-admin">
      <h2 id="shake-options-admin" className="text-xl font-semibold">
        Shake options
      </h2>
      <p>Add one-time choices customers can select at checkout.</p>
      {options.isPending && <p role="status">Loading shake options…</p>}
      {options.isError && <p role="alert">Could not load shake options. Refresh to try again.</p>}
      {options.data && (
        <>
          <ShakeOptionForm />
          {options.data.map((option) => (
            <details className="store-flow-note" key={option.id}>
              <summary>
                {option.name} · PKR {option.price}
              </summary>
              <ShakeOptionForm option={option} />
            </details>
          ))}
        </>
      )}
    </section>
  );
}

function ShakeOptionForm({ option }: { option?: ShakeOption }) {
  const queryClient = useQueryClient();
  const fieldPrefix = option?.id ?? "new-shake";
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const name = String(form.get("name")).trim();
      if (!name) throw new Error("Enter a shake name.");
      const { error } = await supabase.rpc("save_pilot_shake_option", {
        option_id: option?.id ?? null,
        option_name: name,
        option_price: Number(form.get("price")),
      });
      if (error?.code === "23505") throw new Error("That shake name already exists.");
      if (error) throw new Error("Could not save the shake option. Try again.");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shakeOptionsKey }),
  });

  return (
    <form
      className="account-form"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        try {
          await save.mutateAsync(new FormData(form));
          if (!option) form.reset();
        } catch {
          // The form displays the mutation error.
        }
      }}
    >
      <fieldset disabled={save.isPending} className="grid gap-3">
        <div>
          <Label htmlFor={`${fieldPrefix}-name`}>Shake name</Label>
          <Input
            id={`${fieldPrefix}-name`}
            name="name"
            defaultValue={option?.name}
            required
            maxLength={80}
          />
        </div>
        <div>
          <Label htmlFor={`${fieldPrefix}-price`}>Price (PKR)</Label>
          <Input
            id={`${fieldPrefix}-price`}
            name="price"
            defaultValue={option?.price}
            type="number"
            required
            min={1}
            max={999999}
          />
        </div>
        <Button type="submit">{option ? "Save shake option" : "Add shake option"}</Button>
      </fieldset>
      {save.isSuccess && <p role="status">Shake option saved.</p>}
      {save.isError && <p role="alert">{save.error.message}</p>}
    </form>
  );
}
