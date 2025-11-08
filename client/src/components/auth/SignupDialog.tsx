import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Please enter a valid email address"),
  displayName: z.string().min(1, "Display name is required"),
  role: z.enum(["rep", "org"]),
  companyName: z.string().optional(),
  accentColor: z.string().optional(),
});

type SignupFormData = z.infer<typeof signupSchema>;

interface SignupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToLogin?: () => void;
}

export default function SignupDialog({ open, onOpenChange, onSwitchToLogin }: SignupDialogProps) {
  const { register } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
      displayName: "",
      role: undefined as any, // Force user to select role
      companyName: "",
      accentColor: "#28D1B4",
    },
  });

  const watchRole = form.watch("role");

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    try {
      await register(data);
      toast({
        title: "Account created successfully",
        description: "Welcome to RepLink!",
      });
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: "Signup failed",
        description: error.message || "Could not create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0B0B0C] border-[#28D1B4]/30 sm:max-w-md max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
          data-testid="button-close-signup"
        >
          <X className="h-4 w-4 text-[#F3F3F3]" />
          <span className="sr-only">Close</span>
        </button>
        <DialogHeader>
          <DialogTitle className="poster-head text-3xl text-[#F3F3F3] uppercase text-center">
            SIGN UP
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                    Account Type
                  </FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger 
                        className="w-full bg-[#F3F3F3]/5 border-[#28D1B4]/20 text-[#F3F3F3]"
                        data-testid="select-role"
                      >
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-[#0B0B0C] border-[#28D1B4]/30">
                      <SelectItem value="rep" className="text-[#F3F3F3]">Sales Representative</SelectItem>
                      <SelectItem value="org" className="text-[#F3F3F3]">Organization</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[#FF5F1F]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                    Username
                  </FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      name="username"
                      className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none transition-colors"
                      data-testid="input-signup-username"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage className="text-[#FF5F1F]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                    Email
                  </FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      name="email"
                      type="email"
                      className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none transition-colors"
                      data-testid="input-signup-email"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage className="text-[#FF5F1F]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                    Password
                  </FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      name="password"
                      type="password"
                      className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none transition-colors"
                      data-testid="input-signup-password"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage className="text-[#FF5F1F]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                    Display Name
                  </FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      name="displayName"
                      className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none transition-colors"
                      data-testid="input-signup-displayname"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage className="text-[#FF5F1F]" />
                </FormItem>
              )}
            />

            {watchRole === "org" && (
              <>
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                        Company Name
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          name="companyName"
                          className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none transition-colors"
                          data-testid="input-signup-companyname"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage className="text-[#FF5F1F]" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="accentColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
                        Brand Color
                      </FormLabel>
                      <FormControl>
                        <div className="flex space-x-2">
                          <input
                            {...field}
                            type="color"
                            className="w-16 h-12 bg-transparent border border-[#28D1B4]/20 rounded cursor-pointer"
                            data-testid="input-signup-accentcolor"
                            disabled={isLoading}
                          />
                          <input
                            value={field.value}
                            onChange={field.onChange}
                            className="flex-1 bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none transition-colors"
                            placeholder="#28D1B4"
                            disabled={isLoading}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-[#FF5F1F]" />
                    </FormItem>
                  )}
                />
              </>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#28D1B4] text-[#0B0B0C] px-6 py-3 rounded-lg poster-head text-sm uppercase tracking-wide hover:bg-[#28D1B4]/90 transition-colors disabled:opacity-50"
                data-testid="button-signup-submit"
              >
                {isLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
              </button>

              {onSwitchToLogin && (
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="w-full text-[#28D1B4] hover:underline text-sm"
                  data-testid="button-switch-login"
                >
                  Already have an account? Log in
                </button>
              )}
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
