const Asset = require("../Models/assetModel");



// *전체 유저자산 정보 가져오기 - 랭킹페이지 - User모델에서 이름 가져오고 Asset모델에서 코인데이터, 현금 데이터 가져오면됨
const getAllAssetData = async(req, res) => {
    const userId = req.user?.id

    if(!userId){
        return res.status(401).json({message: 'login required'})
    }
    
    try {
        let userAsset = await Asset.findOne({userId})
        if(!userAsset){
            userAsset = new Asset({
                userId: userId,
                coins: []
            })
            await userAsset.save()
        }
        
        
        let allUser = await Asset.find({}).populate('userId', 'name')


        res.status(200).json({message: 'success', allUser})
    } catch (error) {
        res.status(500).json({message: 'internal server error'})
    }
}


//* 해당 유저의자산 정보 가져오기
const getAssetData = async(req, res) => {
    const userId = req.user?.id
    if(!userId){
        return res.status(401).json({message: 'logoin required'})
    }
    try {

        let asset = await Asset.findOne({userId}).populate('userId',  'name')
        if(!asset){
            asset = new Asset({
                userId: userId,
                coins: []
            })
            await asset.save()
        }
        return res.status(200).json(asset)
    } catch (error) {
        console.error(error)
        return res.status(500).json({message: 'internal server error'})
    }
}

module.exports = { getAssetData, getAllAssetData}