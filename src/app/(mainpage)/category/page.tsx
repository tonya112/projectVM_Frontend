'use client'
import React, {useEffect, useRef, useState} from 'react';
import {Button, FormInstance, message} from 'antd';
import { Select } from 'antd';
import {Popconfirm} from 'antd';
import {http, HTTPMethod, Obj} from "@/api/http";
import {PaginatedTable, PaginatedTableProps} from "@/components/paginatedTable"
import CustomModal, {ModalType} from "@/components/CustomModal";

type DataType = {
    id: number;
    type: number;
    name: string;
    sort: number;
    status: number;
    createTime: string;
    updateTime: string;
    createUser: number;
    updateUser: number;
};

type FormType = {
    name: string;
    sort: number;
};

export default function Category() {


    const [data, setData] = useState<DataType[]>([])
    const [refreshFlag, setRefreshFlag] = useState(false);
    const [totalItems, setTotalItems] = useState<number>(0)
    const [catType, setCatType] = useState<number>(0)
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [pageSize, setPageSize] = useState<number>(10)
    const [openDishModal, setOpenDishModal] = useState<boolean>(false)
    const [openSetmealModal, setOpenSetmealModal] = useState<boolean>(false)
    const [openUpdateModal, setOpenUpdateModal] = useState<boolean>(false)
    const [currentCatData, setCurrentCatData] = useState<DataType | null>(null)

    const getCurData = (id: number) => {

        const curData = data?.find((item: DataType) => item.id === id) ?? null;
        console.log("Data", data)
        console.log("curData", curData)
        setCurrentCatData(curData)
    }

    const catTypeMap: Record<number, string> = {
        1: 'Dish',
        2: 'Setmeal',
    }

    const categoryOptions = [
    {
        value: '1',
        label: 'Dish',
    },
    {
        value: '2',
        label: 'Setmeal',
    }]


    const categoryInput = useRef<HTMLInputElement>(null)

    const freezeOrActivateCategory = async (status: number, id: number)=> {
        const request: Obj = {
            method: 'POST',
            url: `/api/admin/category/status/${status}`,
            params: {
                id: id
            }
        }
        const res = await http(request)
        if(res.ok){
            message.success('操作成功')
        }
        else{
            message.error('操作失败')
        }
        setRefreshFlag(!refreshFlag)
    }

    const deleteCategory = async (id: number) => {
        const request: Obj = {
            method: 'DELETE',
            url: '/api/admin/category',
            params: {
                id: id
            }
        }
        const res = await http(request)
        if(res.ok){
            message.success('操作成功')
        }
        else{
            message.error('操作失败')
        }
        setRefreshFlag(!refreshFlag)
    }


    const fetchData = async () => {

        const request: Obj = {
            method: 'GET',
            url: '/api/admin/category/page',
            params: {
                page: currentPage,
                pageSize: pageSize,
                ...(catType !== 0 ? { type: catType } : {}),
                ...(categoryInput === null || categoryInput.current === null || categoryInput.current.value === '' ? {} : {name:  categoryInput.current.value})
            }
        }
        const res = await http(request)
        console.log("fetch employee page", res)
        const data = await res.json().then(data => data)
        console.log("employee page data", data)
        setData(data.data.records)
        setTotalItems(data.data.total);
    }

    const useCategorySubmit = (
        type: number,
        method: 'PUT' | 'POST',
        actionText: string,
        id: number | null
    ) => {
        return async (form: FormInstance<FormType>) => {
            try {
                const res = await updateCategory(form, type, method, id);
                const data = await res.json();
                const msg = data.msg;

                if (!msg) {
                    message.success(`${actionText} success`);
                } else {
                    message.error(`${actionText} fail: ${msg}`, 1);
                }
            } catch (err) {
                message.error(`${actionText} fail: ${err}`, 1);
            }

            setRefreshFlag(!refreshFlag)
        };
    };

    const updateCategory = async (form: FormInstance<FormType>, type: number, method: HTTPMethod, id: number |  null) => {
        const request: Obj = {
            method,
            url: '/api/admin/category',
            data: {
                type,
                ...form.getFieldsValue(),
                ...(id? {id} : {})
            }
        }
        return await http(request)
    }


    useEffect(() => {
        fetchData()
    },[refreshFlag, currentPage, pageSize])



    const columns = [
        {
            title: 'category name',
            dataIndex: 'name',
            width: '15%',
            editable: true,
        },
        {
            title: 'category type',
            dataIndex: 'type',
            width: '15%',
            editable: true,
            render: (value: number) => {
                return catTypeMap[value];
            },
        },
        {
            title: 'sort order',
            dataIndex: 'sort',
            width: '15%',
            editable: true,
        },
        {
            title: 'status',
            dataIndex: 'status',
            width: '15%',
            editable: true,
            render: (value: number) => {
                const isActive = value === 1;
                return (
                    <div className="flex items-center gap-2">
                      <span
                          className={`inline-block w-2 h-2 rounded-full ${
                              isActive ? 'bg-green-500' : 'bg-red-500'
                          }`}
                      ></span>
                        <span>{isActive ? 'active' : 'inactive'}</span>
                    </div>
                )
            },
        },
        {
            title: 'last operation time',
            dataIndex: 'updateTime',
            width: '25%',
            editable: true,
        },
        {
            title: 'operation',
            dataIndex: 'operation',
            render: (value: number, record: DataType) => {
                return (
                    <div className="flex gap-2">
                        <Button
                            type="link"
                            onClick={() => {
                                    getCurData(record.id)
                                    setOpenUpdateModal(true)
                                }
                            }
                        >
                            Update
                        </Button>

                        <Popconfirm
                            title= {record.status === 1 ? "Be sure to delete this category?" :"Be sure to activate this category?"}
                            onConfirm={()=>deleteCategory(record.id)}

                        >
                            <Button type="link" danger >
                                Delete
                            </Button>
                        </Popconfirm>

                        <Popconfirm
                            title= {record.status === 1 ? "Be sure to freeze this category?" :"Be sure to activate this category?"}
                            onConfirm={()=>freezeOrActivateCategory(record.status===1 ? 0 : 1,record.id)}

                        >
                            <Button type="link" danger >
                                {record.status === 1 ? 'Freeze' : 'Activate'}
                            </Button>
                        </Popconfirm>
                    </div>

                );
            },
        },
    ];

    const tableProps: PaginatedTableProps<DataType> = {
        columns,
        data,
        total: totalItems,
        currentPage,
        pageSize,
        onPageChange: (page, pageSize) => {
            setCurrentPage(page);
            setPageSize(pageSize);
        },
        rowKey: (record) => record.id,
        loading: false,
        showSizeChanger: true,
        className: 'my-table',
    };


    const addDishFunc = useCategorySubmit(1, 'POST', 'add', null);
    const addDishModal: ModalType = {
        buttonExisted: true,
        buttonText: '+Add Dish',
        modalTitle: 'Add Dish',
        modalContent: [
            {
                title: 'Category Name',
                value: 'name'
            },
            {
                title: 'Sort Order',
                value: 'sort'
            }
        ],
        modalStatus: openDishModal,
        setModalStatus: setOpenDishModal,
        activeFunc: addDishFunc
    }

    const addSetmealFunc = useCategorySubmit(2, 'POST', 'add', null,);
    const addSetmealModal: ModalType = {
        buttonExisted: true,
        buttonText: '+Add Setmeal',
        modalTitle: 'Add Setmeal',
        modalContent: [
            {
                title: 'Category Name',
                value: 'name'
            },
            {
                title: 'Sort Order',
                value: 'sort'
            }
        ],
        modalStatus: openSetmealModal,
        setModalStatus: setOpenSetmealModal,
        activeFunc: addSetmealFunc
    }

    const updateDishFunc = useCategorySubmit(1, 'PUT', 'update', currentCatData?.id ?? null);
    const updateSetmealFunc = useCategorySubmit(2, 'PUT', 'update', currentCatData?.id ?? null);
    const updateModal: ModalType = {
        buttonExisted: false,
        buttonText: 'Update',
        modalTitle: 'Update Category',
        modalContent: [
            {
                title: 'Category Name',
                value: 'name'
            },
            {
                title: 'Sort Order',
                value: 'sort'
            }
        ],
        modalStatus: openUpdateModal,
        setModalStatus: setOpenUpdateModal,
        initialData: currentCatData,
        activeFunc: currentCatData?.type === 1 ? updateDishFunc : updateSetmealFunc
    }

    return (

        <>
            <div  className="flex flex-wrap items-center justify-between gap-4 p-4">

                <div className="flex flex-wrap items-center gap-4 p-4">
                    <span className="text-sm text-gray-800">category name:</span>
                    <input
                        className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Please enter category name" ref={categoryInput}/>
                    <span className="text-sm text-gray-800">category type:</span>
                    <Select
                        showSearch
                        placeholder="please select a type"
                        optionFilterProp="label"
                        allowClear
                        options= {categoryOptions}
                        onChange={(val) => {
                            setCatType(val ?? '0');
                        }}
                        onClear={() => {setCatType(0)}}
                    />
                    <button onClick={fetchData} className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600">Search</button>
                </div>
                <div className="flex flex-wrap items-center gap-4 p-4">
                    <CustomModal {...addDishModal}/>

                    <CustomModal {...addSetmealModal}/>
                </div>
            </div>

            <PaginatedTable<DataType> {...tableProps} />

            <CustomModal {...updateModal}/>
        </>
    );
}
