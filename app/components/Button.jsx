function Button({bgColor, value, onClick}) {
    return ( 
        <button className={"bg-[#24ae7c] p-2 mt-2 rounded cursor-pointer text-white  hover:bg-[#1e9768] transition"} onClick={onClick}>
            {value}
        </button>
     );
}

export default Button;