import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, X, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import closeIconPath from "@assets/Close B_1760975391368.png";

const INDUSTRIES = [
  "Fashion & Apparel",
  "Beauty & Cosmetics",
  "Technology",
  "Food & Beverage",
  "Home & Lifestyle",
  "Sports & Fitness",
  "Entertainment & Media",
  "Travel & Hospitality",
  "Health & Wellness",
  "Automotive",
  "Education",
  "Other"
];

const PROFESSIONAL_TITLES = [
  "Marketing Director",
  "Marketing Team",
  "C-Suite",
  "Brand Manager",
  "Content Creator",
  "Social Media Manager",
  "Other"
];

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", 
  "Italy", "Spain", "Netherlands", "Sweden", "Norway", "Denmark", "Finland",
  "Japan", "South Korea", "Singapore", "Hong Kong", "UAE", "Brazil", "Mexico",
  "Argentina", "India", "China", "New Zealand", "Switzerland", "Austria", "Belgium",
  "Portugal", "Ireland", "Poland", "Czech Republic", "Other"
];

const COUNTRY_CODES = {
  "United States": "+1",
  "United Kingdom": "+44",
  "Canada": "+1",
  "Australia": "+61",
  "Germany": "+49",
  "France": "+33",
  "Italy": "+39",
  "Spain": "+34",
  "Netherlands": "+31",
  "Sweden": "+46",
  "Norway": "+47",
  "Denmark": "+45",
  "Finland": "+358",
  "Japan": "+81",
  "South Korea": "+82",
  "Singapore": "+65",
  "Hong Kong": "+852",
  "UAE": "+971",
  "Brazil": "+55",
  "Mexico": "+52",
  "Argentina": "+54",
  "India": "+91",
  "China": "+86",
  "New Zealand": "+64",
  "Switzerland": "+41",
  "Austria": "+43",
  "Belgium": "+32",
  "Portugal": "+351",
  "Ireland": "+353",
  "Poland": "+48",
  "Czech Republic": "+420",
  "Other": "+"
};

const signUpSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Surname is required"),
  email: z.string().email("Please enter a valid email address"),
  country: z.string().min(1, "Country is required"),
  industry: z.string().min(1, "Industry is required"),
  professionalTitle: z.string().min(1, "Professional title is required"),
  whatsappCountryCode: z.string().min(1, "Country code is required"),
  whatsappNumber: z.string().min(6, "Please enter a valid phone number"),
  websiteUrl: z.string().url("Please enter a complete URL (e.g., https://example.com)"),
  linkedInUrl: z.string().url("Please enter a complete URL (e.g., https://linkedin.com/in/username)"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Please confirm your password"),
  rememberMe: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const signInSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type SignUpFormData = z.infer<typeof signUpSchema>;
type SignInFormData = z.infer<typeof signInSchema>;

interface ComprehensiveAuthFormProps {
  onClose: () => void;
  defaultMode?: 'signin' | 'signup';
}

export default function ComprehensiveAuthForm({ onClose, defaultMode = 'signup' }: ComprehensiveAuthFormProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(defaultMode);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { toast } = useToast();

  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      country: "",
      industry: "",
      professionalTitle: "",
      whatsappCountryCode: "",
      whatsappNumber: "",
      websiteUrl: "",
      linkedInUrl: "",
      username: "",
      password: "",
      confirmPassword: "",
      rememberMe: false,
    },
  });

  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const selectedCountry = signUpForm.watch("country");

  // Auto-populate country code when country changes
  useState(() => {
    if (selectedCountry && COUNTRY_CODES[selectedCountry as keyof typeof COUNTRY_CODES]) {
      signUpForm.setValue("whatsappCountryCode", COUNTRY_CODES[selectedCountry as keyof typeof COUNTRY_CODES]);
    }
  });

  const onSignUp = async (data: SignUpFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          country: data.country,
          industry: data.industry,
          professionalTitle: data.professionalTitle,
          phoneNumber: `${data.whatsappCountryCode}${data.whatsappNumber}`,
          websiteUrl: data.websiteUrl || null,
          linkedInUrl: data.linkedInUrl || null,
          username: data.username,
          password: data.password,
        }),
        credentials: "include",
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Account created successfully!",
          description: `Welcome ${data.firstName}! Your 3-day free trial has started. Check your email for confirmation details.`,
        });
        
        // Auto-login after successful registration
        window.location.href = "/dashboard";
      } else {
        const error = await response.json();
        toast({
          title: "Registration failed",
          description: error.message || "Unable to create account. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Registration failed",
        description: "Network error. Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSignIn = async (data: SignInFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (response.ok) {
        toast({
          title: "Login successful",
          description: "Welcome back! Redirecting to dashboard...",
        });
        window.location.href = "/dashboard";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}>
      <div 
        className="login-container relative h-full overflow-y-auto" 
        style={{ 
          width: "35%", 
          minWidth: "400px",
          maxWidth: "600px",
          paddingTop: "2rem",
          paddingBottom: "2rem"
        }}
      >
        {/* Close Icon */}
        <button
          onClick={onClose}
          className="close-btn-circular"
          data-testid="auth-close"
        >
          <span className="text-black text-2xl font-bold">×</span>
        </button>

        <div className="px-8">
          {mode === 'signup' ? (
            <div>
              <h2 className="text-3xl font-black mb-2" style={{ fontFamily: "'Press Start 2P', 'Courier New', monospace", color: "#000000" }}>Create Account</h2>
              <p className="mb-6" style={{ color: "#000000" }}>Start your 3-day free trial. No credit card required.</p>

              <Form {...signUpForm}>
                <form onSubmit={signUpForm.handleSubmit(onSignUp)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={signUpForm.control}
                      name="firstName"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="First Name"
                              className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                              style={{ border: "1px solid #000000", borderRadius: "30px" }}
                              data-testid="input-firstname"
                            />
                          </FormControl>
                          {fieldState.error && <FormMessage className="text-yellow-500" />}
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="lastName"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="Surname"
                              className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                              style={{ border: "1px solid #000000", borderRadius: "30px" }}
                              data-testid="input-lastname"
                            />
                          </FormControl>
                          {fieldState.error && <FormMessage className="text-yellow-500" />}
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={signUpForm.control}
                    name="email"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="email"
                            placeholder="Email"
                            className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                            style={{ border: "1px solid #000000", borderRadius: "30px" }}
                            data-testid="input-email"
                          />
                        </FormControl>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="country"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className={`bg-white/10 text-black auth-select-no-hover ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`} style={{ border: "1px solid #000000", borderRadius: "30px" }} data-testid="select-country">
                              <SelectValue placeholder="Country" className="text-black" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-black border-white/20">
                            {COUNTRIES.map((country) => (
                              <SelectItem key={country} value={country} className="text-white hover:bg-white/10 focus:bg-white/10">{country}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="industry"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className={`bg-white/10 text-black auth-select-no-hover ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`} style={{ border: "1px solid #000000", borderRadius: "30px" }} data-testid="select-industry">
                              <SelectValue placeholder="Industry" className="text-black" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-black border-white/20">
                            {INDUSTRIES.map((industry) => (
                              <SelectItem key={industry} value={industry} className="text-white hover:bg-white/10 focus:bg-white/10">{industry}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="professionalTitle"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className={`bg-white/10 text-black auth-select-no-hover ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`} style={{ border: "1px solid #000000", borderRadius: "30px" }} data-testid="select-title">
                              <SelectValue placeholder="Professional Title" className="text-black" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-black border-white/20">
                            {PROFESSIONAL_TITLES.map((title) => (
                              <SelectItem key={title} value={title} className="text-white hover:bg-white/10 focus:bg-white/10">{title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <FormField
                      control={signUpForm.control}
                      name="whatsappCountryCode"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="+1"
                              className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                              style={{ border: "1px solid #000000", borderRadius: "30px" }}
                              data-testid="input-country-code"
                            />
                          </FormControl>
                          {fieldState.error && <FormMessage className="text-yellow-500 text-xs" />}
                        </FormItem>
                      )}
                    />

                    <div className="col-span-2">
                      <FormField
                        control={signUpForm.control}
                        name="whatsappNumber"
                        render={({ field, fieldState }) => (
                          <FormItem>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="WhatsApp Number"
                                className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                                style={{ border: "1px solid #000000", borderRadius: "30px" }}
                                data-testid="input-whatsapp"
                              />
                            </FormControl>
                            {fieldState.error && <FormMessage className="text-yellow-500 text-xs" />}
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <FormField
                    control={signUpForm.control}
                    name="websiteUrl"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Website URL (https://example.com)"
                            className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                            style={{ border: "1px solid #000000", borderRadius: "30px" }}
                            data-testid="input-website"
                          />
                        </FormControl>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="linkedInUrl"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="LinkedIn URL (https://linkedin.com/in/username)"
                            className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                            style={{ border: "1px solid #000000", borderRadius: "30px" }}
                            data-testid="input-linkedin"
                          />
                        </FormControl>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="username"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Username"
                            className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                            style={{ border: "1px solid #000000", borderRadius: "30px" }}
                            data-testid="input-username"
                          />
                        </FormControl>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="password"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              {...field} 
                              type={showPassword ? "text" : "password"}
                              placeholder="Password"
                              className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                              style={{ border: "1px solid #000000", borderRadius: "30px" }}
                              data-testid="input-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2"
                              style={{ backgroundColor: "#ffde59", borderRadius: "50%", padding: "4px" }}
                            >
                              {showPassword ? <EyeOff size={18} style={{ color: "#000000" }} /> : <Eye size={18} style={{ color: "#000000" }} />}
                            </button>
                          </div>
                        </FormControl>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={signUpForm.control}
                    name="confirmPassword"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              {...field} 
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Confirm Password"
                              className={`bg-white/10 text-black placeholder:text-black/50 ${fieldState.error ? 'border-yellow-500 bg-yellow-500/10' : ''}`}
                              style={{ border: "1px solid #000000", borderRadius: "30px" }}
                              data-testid="input-confirm-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2"
                              style={{ backgroundColor: "#ffde59", borderRadius: "50%", padding: "4px" }}
                            >
                              {showConfirmPassword ? <EyeOff size={18} style={{ color: "#000000" }} /> : <Eye size={18} style={{ color: "#000000" }} />}
                            </button>
                          </div>
                        </FormControl>
                        {fieldState.error && <FormMessage className="text-yellow-500" />}
                      </FormItem>
                    )}
                  />

                  <div className="p-4 mt-4" style={{ backgroundColor: "#ff914d", border: "0px", borderRadius: "20px" }}>
                    <p className="text-sm" style={{ color: "#ffffff" }}>
                      <strong>3-Day Free Trial</strong> - No credit card required until your trial ends
                    </p>
                  </div>

                  <FormField
                    control={signUpForm.control}
                    name="rememberMe"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0 mt-4">
                        <FormControl>
                          <input
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            className="w-4 h-4 rounded border-white/20 bg-white/10 cursor-pointer"
                            data-testid="checkbox-remember-me"
                          />
                        </FormControl>
                        <label className="text-sm cursor-pointer" style={{ color: "#000000" }} onClick={() => field.onChange(!field.value)}>
                          Remember me
                        </label>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full font-bold py-6 text-lg uppercase transition-all duration-300 mt-4 auth-no-hover auth-grow-click"
                    data-testid="button-signup"
                    style={{
                      backgroundColor: '#ff66c4',
                      color: '#ffffff',
                      border: 'none'
                    }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        CREATING ACCOUNT...
                      </>
                    ) : (
                      "CREATE ACCOUNT"
                    )}
                  </Button>

                  <p className="text-center mt-4" style={{ color: "#000000" }}>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setMode('signin')}
                      className="hover:underline font-semibold"
                      style={{ color: "#000000" }}
                      data-testid="button-switch-signin"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              </Form>
            </div>
          ) : (
            <div>
              <h2 className="text-3xl font-black mb-2" style={{ color: "#000000" }}>Sign In</h2>
              <p className="mb-6" style={{ color: "#000000" }}>Welcome back! Enter your credentials to continue.</p>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const username = formData.get('username') as string;
                const password = formData.get('password') as string;
                
                if (!username || !password) {
                  toast({
                    title: "Validation Error",
                    description: "Please enter both username and password",
                    variant: "destructive",
                  });
                  return;
                }
                
                onSignIn({ username, password });
              }} className="space-y-4">
                <div>
                  <input 
                    name="username"
                    type="text"
                    placeholder="Username"
                    autoComplete="username"
                    required
                    className="flex h-10 w-full bg-white/10 px-3 py-2 text-black placeholder:text-black/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50"
                    style={{ border: "1px solid #000000", borderRadius: "30px" }}
                    data-testid="input-signin-username"
                  />
                </div>

                <div>
                  <input 
                    name="password"
                    type="password"
                    placeholder="Password"
                    autoComplete="current-password"
                    required
                    className="flex h-10 w-full bg-white/10 px-3 py-2 text-black placeholder:text-black/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50"
                    style={{ border: "1px solid #000000", borderRadius: "30px" }}
                    data-testid="input-signin-password"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full text-black font-bold py-6 mt-6 auth-no-hover"
                  disabled={isLoading}
                  style={{ backgroundColor: "#ffffff", border: "none" }}
                  data-testid="button-signin-submit"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>

                <p className="text-center mt-4" style={{ color: "#000000" }}>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="hover:underline font-semibold"
                    style={{ color: "#000000" }}
                    data-testid="button-switch-signup"
                  >
                    Sign Up
                  </button>
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
