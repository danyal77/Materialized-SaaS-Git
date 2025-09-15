import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Zap, Mail, Eye, EyeOff } from "lucide-react";
import { FaGoogle, FaFacebook } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onLoginSuccess?: () => void;
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (response.ok) {
        toast({
          title: "Login successful",
          description: "Welcome back! Redirecting you to the dashboard...",
        });
        // Reload page to refresh authentication state
        window.location.href = "/dashboard";
        onLoginSuccess?.();
      } else {
        const error = await response.json();
        toast({
          title: "Login failed",
          description: error.message || "Invalid username or password",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto backdrop-blur-sm bg-white/95 border border-white/20 shadow-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-black text-gray-900">
          Welcome Back
        </CardTitle>
        <p className="text-gray-600 text-sm leading-relaxed">
          Already a user? Login with your credentials or social accounts
        </p>
      </CardHeader>
      <CardContent>
        {/* Social Login Options */}
        <div className="space-y-3 mb-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.location.href = '/api/login'}
            className="w-full h-12 text-base border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
            data-testid="button-google-login"
          >
            <FaGoogle className="mr-3 h-5 w-5 text-red-500" />
            Continue with Google
          </Button>
          
          <Button
            type="button"
            variant="outline"
            onClick={() => window.location.href = '/api/login'}
            className="w-full h-12 text-base border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
            data-testid="button-facebook-login"
          >
            <FaFacebook className="mr-3 h-5 w-5 text-blue-600" />
            Continue with Facebook
          </Button>
        </div>
        
        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500">Or continue with credentials</span>
          </div>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Username"
                      className="border-none focus:ring-0 focus:ring-offset-0 h-12 text-lg bg-gray-50 focus:bg-white"
                      data-testid="input-username"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        className="border-none focus:ring-0 focus:ring-offset-0 h-12 text-lg bg-gray-50 focus:bg-white pr-12"
                        data-testid="input-password"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                        data-testid="button-toggle-password"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Remember Password Feature */}
            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-remember"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-medium text-gray-700 cursor-pointer">
                      Remember me
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full text-white font-bold py-6 text-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl"
              disabled={isLoading}
              data-testid="button-login"
              style={{
                background: 'linear-gradient(145deg, #2a2a2a, #000000, #1a1a1a)',
                borderRadius: '15px',
                boxShadow: '0 15px 35px rgba(0,0,0,0.5), 0 5px 15px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.3), 0 0 20px rgba(64,64,64,0.2)'
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <Zap className="mr-3 h-5 w-5" />
                  Let's Go!
                </>
              )}
            </Button>
          </form>
        </Form>
        
        {/* Sign Up Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 mb-2">
            Not already a user?{" "}
            <button
              type="button"
              onClick={() => {
                // Close login form and scroll to pricing section
                window.location.hash = '';
                setTimeout(() => {
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="text-[#404040] hover:text-[#303030] text-sm bg-transparent border-none p-0 cursor-pointer hover:no-underline focus:outline-none"
              data-testid="link-signup"
            >
              <span className="font-bold">Sign up</span> here →
            </button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}