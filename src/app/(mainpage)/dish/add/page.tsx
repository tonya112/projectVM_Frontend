'use client'

import React, {useEffect, useState} from 'react';
import {Form, Input, Button, message, Select, Upload, Space, Checkbox} from 'antd';
import {useSearchParams, useRouter} from 'next/navigation';
import {http, Obj} from '@/api/http';
import {ArrowLeftOutlined, MinusCircleOutlined, PlusOutlined} from "@ant-design/icons";
import {useWatch} from 'antd/es/form/Form';


const FLAVOR_NAME_OPTIONS = [
    {label: '温度', value: '温度'},
    {label: '甜味', value: '甜味'},
    {label: '忌口', value: '忌口'},
    {label: '辣度', value: '辣度'},
];

const FLAVOR_VALUE_MAP = {
    温度: ['热饮', '常温', '去冰', '少冰', '多冰'],
    甜味: ['无糖', '少糖', '半糖', '多糖', '全糖'],
    忌口: ['不要葱', '不要蒜', '不要香菜', '不要辣'],
    辣度: ['不辣', '微辣', '中辣', '重辣'],
};


// type FlavorItem = {
//     id?: number;
//     dishId?: number;
//     name: string;
//     value: string;
// }

// type DataType = {
//     categoryId: string;
//     categoryName: string;
//     description: string;
//     flavors: FlavorItem;
//     id: number;
//     image: string;
//     name: string;
//     price: number;
//     status: number;
//     updateTime: string
// }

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
    const [dishStatus, setDishStatus] = useState<1|0>(0);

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
            url: '/api/admin/category/list?type=1',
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
                    url: `/api/admin/dish/${id}`,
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
                    flavors: data.data.flavors.map(f => ({
                        id: f.id,
                        dishId: f.dishId,
                        name: f.name,
                        value: JSON.parse(f.value),
                    })),
                })
                setDishStatus(data.data.status)

            };
            fetchData()
        }
    }, []);

    const onFinish = async (values: any) => {
        try {
            setLoading(true);
            const method = isEdit ? 'PUT' : 'POST';
            const url = '/api/admin/dish';
            const transformedFlavors = values.flavors? values.flavors.map(f => ({
                ...f,
                value: JSON.stringify(f.value)
            })) : [];
            const payload = {
                ...values,
                flavors: transformedFlavors,
                image: values.image?.[0]?.url || '',
                status: dishStatus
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
                <span>{isEdit ? 'Edit Dish Information' : 'Add New Dish'}</span>
            </div>
            <div className="p-8 bg-white rounded shadow">
                <h2 className="text-xl font-bold mb-4">{isEdit ? '修改菜品信息' : '新增菜品'}</h2>
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Form.Item label="dish name" name="name" rules={[{required: true}]}>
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

                    <Form.Item label="口味做法配置">
                        <Form.List name="flavors">
                            {(fields, {add, remove}) => (
                                <>
                                    {fields.map(({key, name, ...restField}) => {
                                        const usedNames = getUsedNames().filter((_, i) => i !== name);
                                        const nameOptions = FLAVOR_NAME_OPTIONS.filter(opt => !usedNames.includes(opt.value));
                                        const currentName = form.getFieldValue(['flavors', name, 'name']);

                                        return (
                                            <Space
                                                key={key}
                                                align="start"
                                                style={{display: 'flex', marginBottom: 16}}
                                            >
                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'name']}
                                                    rules={[{required: true, message: '请选择口味名'}]}
                                                >
                                                    <Select
                                                        placeholder="请选择口味"
                                                        style={{width: 120}}
                                                        onChange={(val) => {
                                                            const values = form.getFieldValue('flavors');
                                                            values[name].value = FLAVOR_VALUE_MAP[val] || [];
                                                            form.setFieldsValue({flavors: [...values]});
                                                        }}
                                                    >
                                                        {nameOptions.map(opt => (
                                                            <Select.Option key={opt.value}
                                                                           value={opt.value}>{opt.label}</Select.Option>
                                                        ))}
                                                    </Select>
                                                </Form.Item>

                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'id']}
                                                    hidden
                                                >
                                                    <Input/>
                                                </Form.Item>

                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'dishId']}
                                                    hidden
                                                >
                                                    <Input/>
                                                </Form.Item>

                                                <Form.Item
                                                    {...restField}
                                                    name={[name, 'value']}
                                                    rules={[{required: true, message: '请选择口味值'}]}


                                                >
                                                    <Select
                                                        mode="multiple"
                                                        placeholder="请选择口味值"
                                                        options={FLAVOR_VALUE_MAP[currentName] ? FLAVOR_VALUE_MAP[currentName].map(v => ({
                                                            label: v,
                                                            value: v
                                                        })) : []}
                                                        style={{width: 400}}
                                                        optionLabelProp="label"
                                                    />
                                                </Form.Item>

                                                <Button
                                                    danger
                                                    icon={<MinusCircleOutlined/>}
                                                    onClick={() => remove(name)}
                                                >
                                                    删除
                                                </Button>
                                            </Space>
                                        );
                                    })}

                                    <Form.Item>
                                        <Button
                                            type="primary"
                                            onClick={() => add({name: undefined, value: []})}
                                            icon={<PlusOutlined/>}
                                            disabled={fields.length >= FLAVOR_NAME_OPTIONS.length}
                                        >
                                            添加口味
                                        </Button>
                                    </Form.Item>
                                </>
                            )}
                        </Form.List>
                    </Form.Item>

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
                        <Checkbox checked={dishStatus === 1}
                                  onChange={(e) => setDishStatus(e.target.checked ? 1 : 0)}>sale now</Checkbox>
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
