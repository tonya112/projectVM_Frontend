'use client'

import React, {useEffect, useState} from 'react';
import {Form, Input, Button, message, Select, Upload, Space, Checkbox} from 'antd';
import {useSearchParams, useRouter} from 'next/navigation';
import {http, Obj} from '@/api/http';
import {ArrowLeftOutlined, MinusCircleOutlined, PlusOutlined} from "@ant-design/icons";
import {useWatch} from 'antd/es/form/Form';


type CategoryType = {
    id: number;
    name: string;
};



export default function DishFormPage() {
    const [form] = Form.useForm();
    const searchParams = useSearchParams();
    const router = useRouter();
    const id = searchParams.get('id');
    const isEdit = Boolean(id);
    const [loading, setLoading] = useState(false);
    const [categoryOptions, setCategoryOptions] = useState<{
        key: number;
        label: string,
        value: number,
    }[]>([]);
    const imageList = useWatch('image', form);
    const [setmealStatus, setSetmealStatus] = useState<1|0>(0);

    //
    const [dishesVisible, setDishesVisible] = useState(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [dishTreeData, setDishTreeData] = useState([]);
    const [dishList, setDishList] = useState([]);
    const [selectedDishes, setSelectedDishes] = useState<any[]>([]);
    //

    const getUsedNames = () => {
        const values = form.getFieldValue('flavors') || [];
        return values.map(f => f?.name).filter(Boolean);
    };

    const fileUpload = async ({file, onSuccess, onError}) => {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await http({
                method: 'POST',
                url: '/api/admin/common/upload',
                data: formData,
            });

            console.log("upload formData:", formData)

            const result = await res.json().then(data => data);
            if (result.code === 1 && result.data) {

                if (result.code === 1 && result.data) {
                    file.url = result.data;
                    form.setFieldsValue({
                        image: [file]
                    });
                    onSuccess?.('ok');
                }
            } else {
                message.error(result.msg || 'upload fail');
                onError?.(new Error(result.msg || 'upload fail'));
            }
        } catch (err) {
            message.error('upload fail');
            onError?.(err);
        }
    }


    const fetchCatList = async () => {
        const request: Obj = {
            method: 'GET',
            url: '/api/admin/category/list?type=2',
        }
        const res = await http(request)

        const data = await res.json().then(data => data)
        console.log("category list", data)
        const categoryList: CategoryType[] = data.data

        const list = categoryList.map(cat => {
            return {
                key: cat.id,
                label: cat.name,
                value: Number(cat.id),
            }
        })
        setCategoryOptions(list)
    }

    useEffect(() => {
        fetchCatList()
        if (isEdit) {
            const fetchData = async () => {
                const res = await http({
                    method: 'GET',
                    url: `/api/admin/setmeal/${id}`,
                });
                const data = await res.json().then(data => data)
                form.setFieldsValue({
                    ...data.data,
                    image: [
                        {
                            uid: '-1', // 必须唯一
                            name: '已上传图片',
                            status: 'done',
                            url: data.data.image, // 设置图片地址
                        },
                    ],

                })
                setSetmealStatus(data.data.status)

            };
            fetchData()
        }
    }, []);

    const onFinish = async (values: any) => {
        try {
            setLoading(true);
            const method = isEdit ? 'PUT' : 'POST';
            const url = '/api/admin/setmeal';
            const transformedFlavors = values.flavors? values.flavors.map(f => ({
                ...f,
                value: JSON.stringify(f.value)
            })) : [];
            const payload = {
                ...values,
                flavors: transformedFlavors,
                image: values.image?.[0]?.url || '',
                status: setmealStatus
            }
            console.log("payload: " + payload)

            await http({
                method: method,
                url,

                data: isEdit ? {...payload, id} : payload,
            });
            message.success('operation success');
            router.push('/dish');
        } catch (error) {
            message.error('operation fail' + error);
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
                <span>{isEdit ? 'Edit Setmeal Information' : 'Add New Setmeal'}</span>
            </div>
            <div className="p-8 bg-white rounded shadow">
                <h2 className="text-xl font-bold mb-4">{isEdit ? '修改套餐信息' : '新增套餐'}</h2>
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Form.Item label="setmeal name" name="name" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="categpry" name="categoryId" rules={[{required: true}]}>
                        <Select
                            showSearch
                            placeholder="please select a type"
                            optionFilterProp="label"
                            allowClear
                            options={categoryOptions}
                            // onChange={(val) => {
                            //     setCatType(val ?? 0);
                            // }}
                            // onClear={() => {setCatType(0)}}
                        />
                    </Form.Item>
                    <Form.Item label="price" name="price" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>

                    <Form.Item label="套餐菜品"> <Button onClick={() => setDishesVisible(true)} type="primary">+ 添加菜品</Button> </Form.Item>

                    <Form.Item
                        label="image"
                        name="image"
                        valuePropName="fileList"
                        getValueFromEvent={(e) => {
                            if (Array.isArray(e)) {
                                return e;
                            }
                            return e?.fileList;
                        }}
                        rules={[{required: true, message: 'please upload an image'}]}

                    >
                        <Upload
                            name="file"
                            listType="picture-card"
                            maxCount={1}
                            accept=".jpg,.jpeg,.png"
                            showUploadList={{showRemoveIcon: true}}
                            beforeUpload={(file) => {
                                const isImage = file.type.startsWith('image/');
                                const isLt2M = file.size / 1024 / 1024 < 2;

                                if (!isImage) {
                                    message.error('only upload JPG/PNG file');
                                    return Upload.LIST_IGNORE;
                                }
                                if (!isLt2M) {
                                    message.error('must be less than 2MB');
                                    return Upload.LIST_IGNORE;
                                }
                                return true;
                            }}
                            customRequest={(options) => fileUpload(options)}
                        >

                            {imageList?.length >= 1 ? null : (
                                <div>
                                    <PlusOutlined/>
                                    <div style={{marginTop: 8}}>上传</div>
                                </div>
                            )}

                        </Upload>
                    </Form.Item>

                    <Form.Item label="description" name="description" rules={[{required: true}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item
                        name="status"
                        valuePropName="checked"
                        label="sale status"

                    >
                        <Checkbox checked={setmealStatus === 1}
                                  onChange={(e) => setSetmealStatus(e.target.checked ? 1 : 0)}>sale now</Checkbox>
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
