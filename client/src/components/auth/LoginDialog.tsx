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
import { X } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToSignup?: () => void;
}

export default function LoginDialog({ open, onOpenChange, onSwitchToSignup }: LoginDialogProps) {
  const { login } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      await login(data.username, data.password);
      toast({
        title: "Logged in successfully",
        description: "Welcome back!",
      });
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0B0B0C] border-[#28D1B4]/30 sm:max-w-md">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
          data-testid="button-close-login"
        >
          <X className="h-4 w-4 text-[#F3F3F3]" />
          <span className="sr-only">Close</span>
        </button>
        <DialogHeader>
          <DialogTitle className="poster-head text-3xl text-[#F3F3F3] uppercase text-center">
            LOG IN
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                      data-testid="input-login-username"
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
                      data-testid="input-login-password"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage className="text-[#FF5F1F]" />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#28D1B4] text-[#0B0B0C] px-6 py-3 rounded-lg poster-head text-sm uppercase tracking-wide hover:bg-[#28D1B4]/90 transition-colors disabled:opacity-50"
                data-testid="button-login-submit"
              >
                {isLoading ? "LOGGING IN..." : "LOG IN"}
              </button>

              {onSwitchToSignup && (
                <button
                  type="button"
                  onClick={onSwitchToSignup}
                  className="w-full text-[#28D1B4] hover:underline text-sm"
                  data-testid="button-switch-signup"
                >
                  Don't have an account? Sign up
                </button>
              )}
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
