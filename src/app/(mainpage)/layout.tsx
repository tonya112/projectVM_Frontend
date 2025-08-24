import '@ant-design/v5-patch-for-react-19';
import type { Metadata } from "next";
import React from "react";
import { AntdRegistry } from '@ant-design/nextjs-registry';
import MainPage from "@/components/mainPage";


export const metadata: Metadata = {
    title: "CangQiong Delivery",
    description: "CangQiong Demo",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            <AntdRegistry>
                <MainPage>
                    {children}
                </MainPage>
            </AntdRegistry>
        </>


    );
}
