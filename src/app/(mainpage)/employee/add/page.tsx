'use client'

import React, {useEffect, useState} from 'react';
import {Form, Input, Button, Radio, message} from 'antd';
import {useSearchParams, useRouter} from 'next/navigation';
import {http, HTTPMethod} from '@/api/http'; // 你的封装请求
import {ArrowLeftOutlined} from "@ant-design/icons";

type DataType = {
    id: number,
    idNumber: string,
    name: string,
    phone: string,
    sex: string,
    username: string,
}

export default function EmployeeFormPage() {
    const [form] = Form.useForm();
    const searchParams = useSearchParams();
    const router = useRouter();
    const id = searchParams.get('id');
    const isEdit = Boolean(id);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit) {
            // 获取员工详情
            const fetchData = async () => {
                const res = await http({
                    method: 'GET',
                    url: `/api/admin/employee/${id}`,
                });
                const data = await res.json().then(data => data)
                form.setFieldsValue(data.data)
            };
            fetchData()
        }
    }, [id]);

    const onFinish = async (values: DataType) => {
        try {
            setLoading(true);
            const method = isEdit ? 'PUT' : 'POST';
            const url = '/api/admin/employee';
            await http({
                method: method,
                url,
                data: isEdit ? {...values, id} : values,
            });
            message.success('操作成功');
            router.push('/employee');
        } catch (error) {
            message.error('操作失败' + error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <div className="flex items-center mb-4 text-lg font-semibold">
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined/>}
                    onClick={() => router.back()}
                    className="mr-2"
                >
                    <span className="text-gray-500">go back</span>
                </Button>
                <span>{isEdit ? 'Edit Employee Information' : 'Add New Employee'}</span>
            </div>
            <div className="p-8 bg-white rounded shadow">
                <h2 className="text-xl font-bold mb-4">{isEdit ? '修改员工信息' : '新增员工'}</h2>
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Form.Item label="账号" name="username" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="员工姓名" name="name" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="手机号" name="phone" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="性别" name="sex" rules={[{required: true}]}>
                        <Radio.Group>
                            <Radio value="1">男</Radio>
                            <Radio value="0">女</Radio>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item label="身份证号" name="idNumber" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>
                    <div className="flex gap-4 mt-4">
                        <Button onClick={() => router.back()}>取消</Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            保存
                        </Button>
                    </div>
                </Form>
            </div>
        </div>
    );
}
