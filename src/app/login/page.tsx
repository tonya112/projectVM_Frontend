
import LoginForm from "@/components/loginForm";
import Image from "next/image";
export default function Login() {

    return (
        <div className="min-h-screen bg-[#2c2c2c] flex items-center justify-center">
            <div className="flex w-[800px] h-[500px] rounded-xl overflow-hidden shadow-2xl bg-white">

                <div className="w-1/2 h-full">
                    <img
                        src="/login-l.png"
                        alt="login-img"
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="w-1/2 h-full flex items-center justify-center p-8">
                    <LoginForm />
                </div>
            </div>
        </div>

        );
}
