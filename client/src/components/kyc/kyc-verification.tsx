import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Shield,
  Upload,
  FileText,
  CreditCard,
  Home,
  User,
  Briefcase,
  DollarSign,
  Calendar,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const kycSchema = z.object({
  dateOfBirth: z.string().min(1, "Date of birth is required").refine((val) => {
    if (!val) return false;
    const date = new Date(val);
    return !isNaN(date.getTime()) && date < new Date();
  }, "Please enter a valid date of birth"),
  socialSecurityNumber: z.string().min(9, "Valid SSN is required").max(11),
  occupation: z.string().min(1, "Occupation is required"),
  employerName: z.string().min(1, "Employer name is required"),
  annualIncome: z.string().min(1, "Annual income is required"),
  identityDocumentType: z.string().min(1, "Identity document type is required"),
  identityDocumentNumber: z.string().min(1, "Document number is required"),
  identityDocumentExpiry: z.string().min(1, "Document expiry date is required").refine((val) => {
    if (!val) return false;
    const date = new Date(val);
    return !isNaN(date.getTime()) && date > new Date();
  }, "Document expiry date must be in the future"),
  proofOfAddressType: z.string().min(1, "Proof of address type is required"),
});

type KYCFormData = z.infer<typeof kycSchema>;

interface KYCVerificationProps {
  userId: number;
  currentStatus?: string;
  onComplete?: () => void;
}

export function KYCVerification({ userId, currentStatus = "pending", onComplete }: KYCVerificationProps) {
  const [step, setStep] = useState(1);
  const [uploadedDocuments, setUploadedDocuments] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<KYCFormData>({
    resolver: zodResolver(kycSchema),
    defaultValues: {
      dateOfBirth: "",
      socialSecurityNumber: "",
      occupation: "",
      employerName: "",
      annualIncome: "",
      identityDocumentType: "",
      identityDocumentNumber: "",
      identityDocumentExpiry: "",
      proofOfAddressType: "",
    },
  });

  const submitKYC = useMutation({
    mutationFn: async (data: KYCFormData) => {
      return await apiRequest("/api/kyc/submit", "POST", {
        ...data,
        userId,
        uploadedDocuments,
      });
    },
    onSuccess: () => {
      toast({
        title: "KYC Submitted Successfully",
        description: "Your verification information has been submitted for review. You'll be notified once approved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      if (onComplete) onComplete();
    },
    onError: (error) => {
      toast({
        title: "Submission Failed", 
        description: error instanceof Error ? error.message : "Failed to submit KYC information",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const files = event.target.files;
    if (files && files[0]) {
      const file = files[0];
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file type
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PNG, JPG, or PDF file.",
          variant: "destructive",
        });
        return;
      }
      
      // Simulate document upload - in production, upload to secure storage
      const fileName = `${docType}_${Date.now()}_${file.name}`;
      setUploadedDocuments(prev => [...prev, fileName]);
      toast({
        title: "Document Uploaded Successfully",
        description: `${docType === 'identity' ? 'Identity document' : 'Proof of address'} has been uploaded.`,
      });
      
      // Reset the input
      event.target.value = '';
    }
  };

  const onSubmit = (data: KYCFormData) => {
    console.log("=== KYC FORM SUBMISSION ===");
    console.log("Form data:", data);
    console.log("Form errors:", form.formState.errors);
    console.log("Uploaded documents:", uploadedDocuments);
    console.log("Current step:", step);
    console.log("User ID:", userId);
    
    // Check if we're on the final step
    if (step !== 3) {
      toast({
        title: "Form Not Complete",
        description: "Please complete all steps before submitting.",
        variant: "destructive",
      });
      return;
    }
    
    // Additional client-side validation
    if (!data.dateOfBirth) {
      console.log("Missing date of birth");
      toast({
        title: "Missing Date of Birth",
        description: "Please select your date of birth.",
        variant: "destructive",
      });
      return;
    }
    
    if (!data.identityDocumentExpiry) {
      console.log("Missing document expiry");
      toast({
        title: "Missing Document Expiry Date",
        description: "Please enter the expiry date for your identity document.",
        variant: "destructive",
      });
      return;
    }
    
    // Check if all required documents are uploaded
    if (uploadedDocuments.length < 2) {
      console.log("Missing documents, count:", uploadedDocuments.length);
      toast({
        title: "Documents Required",
        description: "Please upload both identity document and proof of address before submitting.",
        variant: "destructive",
      });
      return;
    }
    
    console.log("All validations passed, submitting to API...");
    submitKYC.mutate(data);
  };

  const documentTypes = [
    { value: "drivers_license", label: "Driver's License" },
    { value: "passport", label: "Passport" },
    { value: "state_id", label: "State ID" },
    { value: "military_id", label: "Military ID" },
  ];

  const addressProofTypes = [
    { value: "utility_bill", label: "Utility Bill" },
    { value: "bank_statement", label: "Bank Statement" },
    { value: "lease_agreement", label: "Lease Agreement" },
    { value: "government_mail", label: "Government Mail" },
  ];

  const getStatusIcon = () => {
    switch (currentStatus) {
      case "verified":
        return <CheckCircle className="h-8 w-8 text-green-600" />;
      case "rejected":
        return <AlertCircle className="h-8 w-8 text-red-600" />;
      default:
        return <Shield className="h-8 w-8 text-blue-600" />;
    }
  };

  const getStatusMessage = () => {
    switch (currentStatus) {
      case "verified":
        return "Your KYC verification is complete. Your account is fully verified.";
      case "rejected":
        return "Your KYC verification was rejected. Please contact support for assistance.";
      case "requires_review":
        return "Your KYC submission requires additional review. We'll contact you if more information is needed.";
      default:
        return "Complete your KYC verification to unlock all banking features.";
    }
  };

  if (currentStatus === "verified") {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getStatusIcon()}
          </div>
          <CardTitle className="text-green-600">KYC Verification Complete</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-gray-600 mb-4">{getStatusMessage()}</p>
          <div className="flex items-center justify-center space-x-2 text-sm text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>Verified Account</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Status Header */}
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getStatusIcon()}
          </div>
          <CardTitle>KYC Verification Process</CardTitle>
          <p className="text-gray-600">{getStatusMessage()}</p>
        </CardHeader>
      </Card>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= i ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              {i}
            </div>
            {i < 3 && <div className={`w-16 h-1 ${step > i ? 'bg-blue-600' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 1: Personal Information */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="socialSecurityNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Social Security Number</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="XXX-XX-XXXX" 
                            maxLength={11}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="occupation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Occupation</FormLabel>
                        <FormControl>
                          <Input placeholder="Software Engineer" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="employerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employer Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Company Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="annualIncome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Annual Income</FormLabel>
                      <FormControl>
                        <Input placeholder="75000" type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end">
                  <Button type="button" onClick={() => setStep(2)}>
                    Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Identity Verification */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Identity Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="identityDocumentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Identity Document Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select document type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {documentTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="identityDocumentNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Document Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Document number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="identityDocumentExpiry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Expiry Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
                  <div className="text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="identity-upload" className="cursor-pointer inline-block">
                        <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" asChild>
                          <span>Upload Identity Document</span>
                        </Button>
                        <input
                          id="identity-upload"
                          name="identity-upload"
                          type="file"
                          className="sr-only"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, "identity")}
                        />
                      </label>
                      <p className="mt-2 text-xs text-gray-500">
                        PNG, JPG, PDF up to 10MB
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button type="button" onClick={() => setStep(3)}>
                    Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Address Verification */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Home className="mr-2 h-5 w-5" />
                  Address Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="proofOfAddressType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proof of Address Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select proof type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {addressProofTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
                  <div className="text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="address-upload" className="cursor-pointer inline-block">
                        <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" asChild>
                          <span>Upload Proof of Address</span>
                        </Button>
                        <input
                          id="address-upload"
                          name="address-upload"
                          type="file"
                          className="sr-only"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, "address")}
                        />
                      </label>
                      <p className="mt-2 text-xs text-gray-500">
                        PNG, JPG, PDF up to 10MB
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex">
                    <Shield className="h-5 w-5 text-blue-600 mt-1" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-blue-800">
                        Security & Privacy
                      </h3>
                      <p className="mt-2 text-sm text-blue-700">
                        Your information is encrypted and stored securely. We comply with all banking regulations and privacy laws.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={submitKYC.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      console.log("Submit button clicked!");
                      console.log("Current form values:", form.getValues());
                      console.log("Form is valid:", form.formState.isValid);
                      console.log("Form errors:", form.formState.errors);
                    }}
                  >
                    {submitKYC.isPending ? "Submitting..." : "Submit KYC Application"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </form>
      </Form>

      {uploadedDocuments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Uploaded Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {uploadedDocuments.map((doc, index) => (
                <li key={index} className="flex items-center text-sm text-green-600">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {doc}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}