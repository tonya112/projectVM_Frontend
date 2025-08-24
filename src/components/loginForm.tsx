"use client"
import {LockOutlined, UserOutlined} from '@ant-design/icons';
import {Button, Form, Input} from 'antd';
import {http, Obj} from "@/api/http";
import React from "react";
import { message } from 'antd';

const LoginForm: React.FC = () => {

    const onFinish = async (values: any) => {
        console.log('Received values of form: ', values);
        const info  = {
            username: values.username,
            password: values.password
        }
        const request: Obj = {
            method: 'POST',
            url: '/api/admin/employee/login',
            data: info
        }
        try{
            const res = await http(request)

            console.log("res: ",res.ok)

            if (res.ok) {
                const result = await res.json()
                localStorage.setItem('token', result.data.token);
                localStorage.setItem('userId',result.data.id)
                message.success('登录成功');
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 500);
            } else {
                message.error('登录失败：用户名或密码错误');
                console.error('登录失败');
            }

        }
        catch (err: any) {
            console.error(err);
            message.error(err.message || '登录失败');

        }


    };

    return (

        <Form
            name="login"
            initialValues={{remember: true}}
            style={{maxWidth: 360}}
            onFinish={onFinish}
        >
            <Form.Item>
                <div className="flex justify-center">
                    <img
                        src="/icon_logo.png"
                        alt="Logo"
                        style={{ width: '100px', height: 'auto' }}
                    />
                </div>

            </Form.Item>
            <Form.Item
                name="username"
                rules={[{required: true, message: 'Please input your Username!'}]}
            >
                <Input prefix={<UserOutlined/>} placeholder="Username"/>
            </Form.Item>
            <Form.Item
                name="password"
                rules={[{required: true, message: 'Please input your Password!'}]}
            >
                <Input prefix={<LockOutlined/>} type="password" placeholder="Password"/>
            </Form.Item>

            <Form.Item>
                <Button block color="primary" htmlType="submit">
                    Log in
                </Button>
            </Form.Item>
        </Form>

    );
}

export default LoginForm;