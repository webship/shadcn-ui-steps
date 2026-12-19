// The components demo of @webship-js/shadcn-ui-steps: our own page, written from the
// examples of the component set's documentation (MIT). Every component here was added
// with the component set's own CLI (`shadcn add`) on the Radix base.
import * as React from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-3 rounded-lg border p-4"
    >
      <h2 id={`${id}-heading`} className="text-base font-medium">
        {title}
      </h2>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  )
}

function Overlays() {
  return (
    <Section id="overlays" title="Dialogs and sheets">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Edit profile</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Make changes to your profile here. Click save when you&apos;re
              done.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="name-1">Name</Label>
              <Input id="name-1" name="name" defaultValue="Pedro Duarte" />
            </Field>
            <Field>
              <Label htmlFor="username-1">Username</Label>
              <Input id="username-1" name="username" defaultValue="@peduarte" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                type="button"
                onClick={() => toast.success("Profile saved")}
              >
                Save changes
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">Delete account</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => toast("Account deleted")}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">Open settings</Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Settings</SheetTitle>
            <SheetDescription>
              Change the settings of your workspace here.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 px-4">
            <Field>
              <Label htmlFor="sheet-workspace">Workspace name</Label>
              <Input id="sheet-workspace" defaultValue="Acme" />
            </Field>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button>Save settings</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </Section>
  )
}

function Menus() {
  const [statusBar, setStatusBar] = React.useState(true)
  const [activityBar, setActivityBar] = React.useState(false)
  const [position, setPosition] = React.useState("bottom")
  const [last, setLast] = React.useState("nothing yet")

  return (
    <Section id="menus" title="Menus">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">My account</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="start">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => setLast("Profile")}>
              Profile
              <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLast("Billing")}>
              Billing
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLast("Settings")}>
              Settings
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onSelect={() => setLast("Email")}>
                Email
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLast("Message")}>
                Message
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem disabled>API</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setLast("Log out")}
          >
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">View options</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="start">
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={statusBar}
            onCheckedChange={setStatusBar}
          >
            Status Bar
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={activityBar}
            onCheckedChange={setActivityBar}
          >
            Activity Bar
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Panel Position</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
            <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="right">Right</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <p className="w-full text-sm text-muted-foreground" aria-live="polite">
        Last menu choice: <strong>{last}</strong>. Panel position:{" "}
        <strong>{position}</strong>.
      </p>
    </Section>
  )
}

const cities = [
  { value: "amman", label: "Amman" },
  { value: "berlin", label: "Berlin" },
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London" },
  { value: "tokyo", label: "Tokyo" },
]

function Lists() {
  const [open, setOpen] = React.useState(false)
  const [city, setCity] = React.useState("")
  const [paletteOpen, setPaletteOpen] = React.useState(false)
  const [ran, setRan] = React.useState("nothing yet")

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const run = (name: string) => {
    setRan(name)
    setPaletteOpen(false)
  }

  return (
    <Section id="lists" title="Select, combobox and command">
      <Field className="w-48">
        <Label htmlFor="fruit">Fruit</Label>
        <Select>
          <SelectTrigger id="fruit" className="w-48">
            <SelectValue placeholder="Select a fruit" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Fruits</SelectLabel>
              <SelectItem value="apple">Apple</SelectItem>
              <SelectItem value="banana">Banana</SelectItem>
              <SelectItem value="blueberry">Blueberry</SelectItem>
              <SelectItem value="grapes" disabled>
                Grapes
              </SelectItem>
              <SelectItem value="pineapple">Pineapple</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field className="w-56">
        <Label id="city-label">City</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-labelledby="city-label city-value"
              className="w-56 justify-between"
            >
              <span id="city-value">
                {city
                  ? cities.find((c) => c.value === city)?.label
                  : "Select a city..."}
              </span>
              <ChevronsUpDownIcon className="opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-0">
            <Command>
              <CommandInput placeholder="Search city..." className="h-9" />
              <CommandList>
                <CommandEmpty>No city found.</CommandEmpty>
                <CommandGroup>
                  {cities.map((c) => (
                    <CommandItem
                      key={c.value}
                      value={c.value}
                      keywords={[c.label]}
                      onSelect={(v) => {
                        setCity(v === city ? "" : v)
                        setOpen(false)
                      }}
                    >
                      {c.label}
                      <CheckIcon
                        className={cn(
                          "ml-auto",
                          city === c.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </Field>

      <div className="flex flex-col gap-2">
        <Button variant="outline" onClick={() => setPaletteOpen(true)}>
          Open command menu
        </Button>
        <p className="text-sm text-muted-foreground">
          Or press <kbd>Ctrl</kbd> + <kbd>K</kbd>. Last command:{" "}
          <strong>{ran}</strong>.
        </p>
      </div>
      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <Command>
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Suggestions">
              <CommandItem onSelect={() => run("Calendar")}>Calendar</CommandItem>
              <CommandItem onSelect={() => run("Search Emoji")}>
                Search Emoji
              </CommandItem>
              <CommandItem disabled onSelect={() => run("Calculator")}>
                Calculator
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Settings">
              <CommandItem onSelect={() => run("Profile")}>
                Profile
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => run("Billing")}>
                Billing
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => run("Settings")}>
                Settings
                <CommandShortcut>⌘S</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </Section>
  )
}

function Disclosure() {
  return (
    <Section id="disclosure" title="Tabs, accordion, popover and tooltip">
      <Tabs defaultValue="account" className="w-80">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="team" disabled>
            Team
          </TabsTrigger>
        </TabsList>
        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>
                Make changes to your account here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Field>
                <Label htmlFor="tabs-name">Display name</Label>
                <Input id="tabs-name" defaultValue="Pedro Duarte" />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>Password</CardTitle>
              <CardDescription>
                Change your password here. After saving, you&apos;ll be logged
                out.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Field>
                <Label htmlFor="tabs-current">Current password</Label>
                <Input id="tabs-current" type="password" />
              </Field>
            </CardContent>
            <CardFooter>
              <Button>Save password</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      <Accordion type="single" collapsible className="w-80">
        <AccordionItem value="item-1">
          <AccordionTrigger>Is it accessible?</AccordionTrigger>
          <AccordionContent>
            Yes. It adheres to the WAI-ARIA design pattern.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Is it styled?</AccordionTrigger>
          <AccordionContent>
            Yes. It comes with default styles that match the other
            components&apos; aesthetic.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
          <AccordionTrigger>Is it animated?</AccordionTrigger>
          <AccordionContent>
            Yes. It&apos;s animated by default, but you can disable it if you
            prefer.
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Dimensions</Button>
        </PopoverTrigger>
        <PopoverContent className="w-72" aria-label="Dimensions">
          <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">
              Set the dimensions for the layer.
            </p>
            <Field orientation="horizontal">
              <Label htmlFor="width">Width</Label>
              <Input id="width" defaultValue="100%" className="h-8" />
            </Field>
            <Field orientation="horizontal">
              <Label htmlFor="height">Height</Label>
              <Input id="height" defaultValue="25px" className="h-8" />
            </Field>
          </div>
        </PopoverContent>
      </Popover>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Add to library</Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Saves the item to your library</p>
        </TooltipContent>
      </Tooltip>
    </Section>
  )
}

function Toasts() {
  const [undone, setUndone] = React.useState(0)
  return (
    <Section id="toasts" title="Toasts">
      <Button
        variant="outline"
        onClick={() =>
          toast("Event has been created", {
            description: "Sunday, December 03, 2023 at 9:00 AM",
            action: { label: "Undo", onClick: () => setUndone((n) => n + 1) },
          })
        }
      >
        Show toast
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.error("The upload failed")}
      >
        Show error
      </Button>
      <p className="w-full text-sm text-muted-foreground">
        Undone: <strong>{undone}</strong>
      </p>
    </Section>
  )
}

function Choices() {
  return (
    <Section id="choices" title="Checkbox, switch and radio group">
      <Field orientation="horizontal" className="w-auto">
        <Checkbox id="newsletter" defaultChecked />
        <FieldLabel htmlFor="newsletter">Send me the newsletter</FieldLabel>
      </Field>
      <Field orientation="horizontal" className="w-auto">
        <Checkbox id="locked" disabled />
        <FieldLabel htmlFor="locked">Locked option</FieldLabel>
      </Field>
      <Field orientation="horizontal" className="w-auto">
        <Switch id="airplane-mode" />
        <FieldLabel htmlFor="airplane-mode">Airplane Mode</FieldLabel>
      </Field>
      <FieldSet className="w-64">
        <FieldLegend variant="label">Density</FieldLegend>
        <RadioGroup defaultValue="comfortable" aria-label="Density">
          <Field orientation="horizontal">
            <RadioGroupItem value="default" id="r1" />
            <FieldLabel htmlFor="r1">Default</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem value="comfortable" id="r2" />
            <FieldLabel htmlFor="r2">Comfortable</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem value="compact" id="r3" />
            <FieldLabel htmlFor="r3">Compact</FieldLabel>
          </Field>
        </RadioGroup>
      </FieldSet>
    </Section>
  )
}

const formSchema = z.object({
  username: z
    .string()
    .min(2, "Username must be at least 2 characters.")
    .max(20, "Username must be at most 20 characters."),
  email: z.email("Enter a valid email address."),
  role: z.string().min(1, "Choose a role."),
  bio: z.string().max(80, "Bio must be at most 80 characters."),
  terms: z.literal(true, { error: "You must accept the terms." }),
})

type FormValues = z.input<typeof formSchema>

function SignupForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      role: "",
      bio: "",
      terms: false as unknown as true,
    },
  })

  function onSubmit(data: FormValues) {
    toast("Account created", {
      description: `Welcome, ${data.username}.`,
    })
    form.reset()
  }

  return (
    <Section id="form" title="Form">
      <form
        id="signup-form"
        aria-label="Create account"
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-md"
      >
        <FieldGroup>
          <Controller
            name="username"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="signup-username">Username</FieldLabel>
                <Input
                  {...field}
                  id="signup-username"
                  aria-invalid={fieldState.invalid}
                  aria-describedby="signup-username-description"
                  autoComplete="off"
                />
                <FieldDescription id="signup-username-description">
                  This is your public display name.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="signup-email"
                  type="email"
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="role"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="signup-role">Role</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id="signup-role"
                    aria-invalid={fieldState.invalid}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Choose a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="designer">Designer</SelectItem>
                    <SelectItem value="developer">Developer</SelectItem>
                    <SelectItem value="tester">Tester</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="bio"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="signup-bio">Bio</FieldLabel>
                <Textarea
                  {...field}
                  id="signup-bio"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="terms"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                <Checkbox
                  id="signup-terms"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
                <FieldLabel htmlFor="signup-terms">
                  Accept terms and conditions
                </FieldLabel>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Field orientation="horizontal">
            <Button type="submit">Create account</Button>
            <Button type="button" variant="outline" onClick={() => form.reset()}>
              Reset
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </Section>
  )
}

export function App() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Components demo</h1>
        <p className="text-sm text-muted-foreground">
          Accessible components on the Radix base, for the step pack&apos;s
          features.
        </p>
      </header>
      <Overlays />
      <Menus />
      <Lists />
      <Disclosure />
      <Toasts />
      <Choices />
      <SignupForm />
    </main>
  )
}

export default App
