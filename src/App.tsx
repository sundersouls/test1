import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { login, verify } from "./api";
import { Button, Input, Typography, Card, Image, message } from "antd";
import Confetti from "react-confetti";
import {
  UserOutlined,
  LockOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";

export default function App() {
  const [step, setStep] = useState<"login" | "verify">("login");
  const { Title, Text } = Typography;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [showSalute, setShowSalute] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    let interval: number;
    if (step === "verify" && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timeLeft]);

  useEffect(() => {
    if (step === "verify") {
      setTimeLeft(60);
      setCanResend(false);
      setOtpError(false);
      setCode("");
    }
  }, [step]);

  const loginMutation = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: () => {
      setStep("verify");
      messageApi.success("Verification code sent to your email");
    },
    onError: (err: any) => {
      messageApi.error(err.message);
    },
  });

  const verifyMutation = useMutation({
    mutationFn: () => verify(email, code),
    onSuccess: (data) => {
      messageApi.success(`${data.message}. Token: ${data.token}`);
      setOtpError(false);
      setShowSalute(true);
      messageApi.success(`Congrats on successful login! 🎉`);
      setTimeout(() => {
        setShowSalute(false);
      }, 3000);
    },
    onError: (err: any) => {
      setOtpError(true);
      messageApi.error(err.message);
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: () => {
      setTimeLeft(60);
      setCanResend(false);
      setOtpError(false);
      setCode("");
      messageApi.success("New verification code sent");
    },
    onError: (err: any) => {
      messageApi.error(err.message);
    },
  });

  const handleOtpChange = (value: string) => {
    setCode(value);
    if (otpError) {
      setOtpError(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <>
      {contextHolder}
      {showSalute && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
        />
      )}
      <div
        style={{
          display: "flex",
          flex: 1,
          height: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#f0f2f5",
          padding: 24,
        }}
      >
        <Card
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: 8,
            gap: 24,
            isolation: "isolate",
            width: 440,
            minHeight: 338,
            borderRadius: 6,
            alignContent: "center",
            textAlign: "center",
          }}
        >
          {step === "login" && (
            <>
              <Image width={100} src="/logo.svg" preview={false} alt="Logo" />
              <Title level={4}>Sign in to your account to continue</Title>
              <Input
                placeholder="Email"
                prefix={<UserOutlined />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ marginBottom: "1rem" }}
              />
              <Input.Password
                placeholder="Password"
                prefix={<LockOutlined />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ marginBottom: "1rem" }}
              />
              <Button
                type="primary"
                block
                disabled={!email || !password}
                onClick={() => loginMutation.mutate()}
                loading={loginMutation.isPending}
              >
                Log in
              </Button>
            </>
          )}

          {step === "verify" && (
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  paddingTop: 40,
                  paddingBottom: 20,
                  gap: 4,
                  width: 376,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Button
                  type="text"
                  icon={<ArrowLeftOutlined />}
                  onClick={() => setStep("login")}
                  style={{ position: "absolute", top: 20, left: 20 }}
                />
                <Image width={100} src="/logo.svg" preview={false} alt="Logo" />
                <Title level={4}>Two-Factor Authentication</Title>
                <Text>
                  Enter the 6-digit code from the Google Authenticator app
                </Text>

                <div style={{ marginTop: "1rem", marginBottom: "1rem" }}>
                  <Input.OTP
                    formatter={(str) => str.toUpperCase()}
                    size="large"
                    value={code}
                    onChange={handleOtpChange}
                    status={otpError ? "error" : ""}
                    style={{
                      marginBottom: otpError ? "0.5rem" : "1.5rem",
                    }}
                  />
                  {otpError && (
                    <>
                      <br />
                      <Text type="danger" style={{ fontSize: "12px" }}>
                        Invalid OTP
                      </Text>
                    </>
                  )}
                </div>

                {!canResend ? (
                  <Text
                    type="secondary"
                    style={{ fontSize: "14px", marginBottom: "1rem" }}
                  >
                    Resend code in {formatTime(timeLeft)}
                  </Text>
                ) : (
                  <Button
                    type="primary"
                    block
                    onClick={() => resendMutation.mutate()}
                    loading={resendMutation.isPending}
                  >
                    Get New
                  </Button>
                )}
              </div>

              <Button
                type="primary"
                block
                onClick={() => verifyMutation.mutate()}
                loading={verifyMutation.isPending}
                disabled={code.length !== 6}
              >
                Continue
              </Button>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
