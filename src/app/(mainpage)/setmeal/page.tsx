'use client'
import React, { useEffect, useRef, useState} from "react";
import {PaginatedTable, PaginatedTableProps} from "@/components/paginatedTable";
import {Button, message, Popconfirm, Select} from "antd";
import {http, Obj} from "@/api/http";
import {useRouter} from "next/navigation";

type DataType = {
    id: number;
    name: string;
    categoryId: number;
    price: number;
    image: string;
    description: string;
    status: number;
    updateTime: string;
    categoryName: string;
};

type CategoryType = {
    id: number;
    name: string;
};
export default function Setmeal() {

    const [data, setData] = useState<DataType[]>([]);
    const [refreshFlag, setRefreshFlag] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [catType, setCatType] = useState<number>(0)
    const [categoryOptions, setCategoryOptions] = useState<{
        key: number;
        label: string,
        value: number,
    }[]>([])
    const [sellStatus, setSellStatus] = useState(2)
    const setmealInput = useRef<HTMLInputElement>(null)
    const router = useRouter()





    const fetchCatList = async () => {
        const request: Obj = {
            method: 'GET',
            url: '/api/admin/category/list?type=2',
        }
        const res = await http(request)

        const data = await res.json().then(data => data)
        console.log("category list",data)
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


    const fetchData = async () => {
        console.log('catType is', catType, typeof catType);

        const request: Obj = {
            method: 'GET',
            url: '/api/admin/setmeal/page',
            params: {
                page: currentPage,
                pageSize: pageSize,
                ...(sellStatus === 2 ? {} : {status: sellStatus,}),
                // status: sellStatus,
                ...(catType !== 0 ? { categoryId: catType } : {}),
                ...(setmealInput === null || setmealInput.current === null || setmealInput.current.value === '' ? {} : {name:  setmealInput.current.value}),
            }
        }
        const res = await http(request)
        console.log("fetch employee page", res)
        const data = await res.json().then(data => data)
        console.log("employee page data", data)
        setData(data.data.records)
        setTotalItems(data.data.total);
    }

    const [selectedKeys, setSelectedKeys] = useState<number[]>([]);
    const rowSelection = {
        selectedRowKeys: selectedKeys,
        onChange: (keys: number[]) => {
            setSelectedKeys(keys);
        },

    };

    const batchDelete = async () => {
        const request: Obj = {
            method: 'DELETE',
            url: '/api/admin/setmeal',
            params: {
                ids: selectedKeys.join(',')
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

    const deleteSetmeal = async (id: number) => {
        const request: Obj = {
            method: 'DELETE',
            url: '/api/admin/setmeal',
            params: {
                ids: id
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

    const freezeOrActivateSetmeal = async (status: number, id: number) => {
        const request: Obj = {
            method: 'POST',
            url: `/api/admin/setmeal/status/${status}`,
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


    useEffect(()=>{
        fetchCatList()
        fetchData()
    },[])

    //todo handle twice request
    useEffect(() => {
        fetchData()
    }, [currentPage, pageSize, refreshFlag]);





    const columns = [
        {
            title: 'setmeal name',
            dataIndex: 'name',
            width: '15%',
            editable: true,
        },
        {
            title: 'image',
            dataIndex: 'type',
            width: '15%',
            editable: true,
            render: (value: string) => {
                return <img src={value} alt="image" style={{ width: 40, height: 40 }} />;
            },
        },
        {
            title: 'category',
            dataIndex: 'categoryName',
            width: '15%',
            editable: true,
        },
        {
            title: 'price',
            dataIndex: 'price',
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
                                router.push(`/setmeal/add?id=${record.id}`)
                            }
                            }
                        >
                            Update
                        </Button>

                        <Popconfirm
                            title= {record.status === 1 ? "Be sure to delete this setmeal?" :"Be sure to activate this setmeal?"}
                            onConfirm={()=>deleteSetmeal(record.id)}

                        >
                            <Button type="link" danger >
                                Delete
                            </Button>
                        </Popconfirm>

                        <Popconfirm
                            title= {record.status === 1 ? "Be sure to freeze this setmeal?" :"Be sure to activate this setmeal?"}
                            onConfirm={()=>freezeOrActivateSetmeal(record.status===1 ? 0 : 1,record.id)}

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
        rowSelection,
        data,
        columns,
        total: totalItems,
        currentPage,
        pageSize,
        onPageChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size);
        },
    };

    return (
        <>
            <div  className="flex flex-wrap items-center justify-between gap-4 p-4">

                <div className="flex flex-wrap items-center gap-4 p-4">
                    <span className="text-sm text-gray-800">dish name:</span>
                    <input
                        className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Please enter setmeal name" ref={setmealInput}/>
                    <span className="text-sm text-gray-800">category type:</span>
                    <Select
                        showSearch
                        placeholder="please select a type"
                        optionFilterProp="label"
                        allowClear
                        options= {categoryOptions}
                        onChange={(val) => {
                            setCatType(val ?? 0);
                        }}
                        onClear={() => {setCatType(0)}}
                    />
                    <span className="text-sm text-gray-800">status:</span>
                    <Select
                        placeholder="please select a status"
                        optionFilterProp="label"
                        allowClear
                        options= {[{value: '0', label: 'inactive'},{value: '1', label: 'active'}]}
                        onChange={(val) => {
                            setSellStatus(val ?? 2);
                        }}
                        onClear={() => {setSellStatus(2)}}
                    />
                    <button onClick={fetchData} className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600">Search</button>
                </div>
                <div className="flex flex-wrap items-center gap-4 p-4">
                    <Button onClick={()=> batchDelete()} type="primary">Batch Delete</Button>
                    <Button onClick={()=> router.push('/dish/add')} type="primary">Add New Dish</Button>
                </div>
            </div>
            <PaginatedTable<DataType> {...tableProps} />
        </>
    );
}

