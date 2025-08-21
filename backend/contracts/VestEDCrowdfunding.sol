// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract VestEDCrowdfunding {
    enum Party { None, Student, School }
    enum Status { Active, Cancelled, Completed, Suspended, Deleted }

    struct DonorInfo {
        address addr;
        uint256 amount;
        string name;
        uint64 time;
    }

    struct Campaign {
        uint256 id;
        address payable creator;
        string title;
        string story;
        string image;
        uint256 goal;
        uint64 deadline;
        uint256 amountRaised;
        Status status;
        Party party;
        string partyName;
        bool refundIfGoalNotMet;
        bool refundIfCancelled;
        uint256 donorCount;
        address topDonor;
        uint256 topDonation;
        address recentDonor;
        uint64 createdAt;
        bool isDeleted;
    }

    // Admin and access control
    address public owner;
    mapping(address => bool) public admins;
    bool public paused;

    // Core mappings
    mapping(address => Party) public partyOf;
    mapping(address => string) public partyDisplayName;

    uint256 public nextId;
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => DonorInfo[]) private donorsOf;
    mapping(uint256 => mapping(address => uint256)) public donatedAmount;
    mapping(uint256 => mapping(address => bool)) public refunded;

    // Deleted campaigns tracking
    uint256[] public deletedCampaigns;
    mapping(uint256 => bool) public campaignDeleted;

    // Events
    event Registered(address indexed owner, Party party, string name);
    event CampaignCreated(uint256 indexed id, address indexed creator, string title, uint256 goal, uint64 deadline);
    event CampaignUpdated(uint256 indexed id, address indexed updatedBy, string field);
    event CampaignDeleted(uint256 indexed id, address indexed deletedBy);
    event CampaignRestored(uint256 indexed id, address indexed restoredBy);
    event DonationReceived(uint256 indexed id, address indexed donor, uint256 amount, string name);
    event CampaignStatusChanged(uint256 indexed id, Status status);
    event DeadlineExtended(uint256 indexed id, uint64 newDeadline);
    event FundsWithdrawn(uint256 indexed id, address indexed to, uint256 amount);
    event Refunded(uint256 indexed id, address indexed donor, uint256 amount);
    event AdminAdded(address indexed admin);
    event AdminRemoved(address indexed admin);
    event ContractPaused(address indexed by);
    event ContractUnpaused(address indexed by);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == owner, "not admin");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "contract paused");
        _;
    }

    modifier campaignExists(uint256 id) {
        require(id > 0 && id <= nextId, "campaign not found");
        require(!campaigns[id].isDeleted, "campaign deleted");
        _;
    }

    // Constructor
    constructor() {
        owner = msg.sender;
        admins[msg.sender] = true;
    }

    function register(Party party, string calldata displayName) external {
        require(party == Party.Student || party == Party.School, "bad party");
        partyOf[msg.sender] = party;
        partyDisplayName[msg.sender] = displayName;
        emit Registered(msg.sender, party, displayName);
    }

    function startCampaign(
        string calldata title,
        string calldata story,
        string calldata image,
        uint256 goal,
        uint64 deadline,
        bool refundIfGoalNotMet,
        bool refundIfCancelled
    ) external returns (uint256 id) {
        require(goal > 0, "goal=0");
        require(deadline > block.timestamp, "bad deadline");

        id = ++nextId;
        Campaign storage c = campaigns[id];
        c.id = id;
        c.creator = payable(msg.sender);
        c.title = title;
        c.story = story;
        c.image = image;
        c.goal = goal;
        c.deadline = deadline;
        c.status = Status.Active;
        c.party = partyOf[msg.sender];
        c.partyName = partyDisplayName[msg.sender];
        c.refundIfGoalNotMet = refundIfGoalNotMet;
        c.refundIfCancelled = refundIfCancelled;
        c.createdAt = uint64(block.timestamp);
        c.isDeleted = false;

        emit CampaignCreated(id, msg.sender, title, goal, deadline);
    }

    function donateWithName(uint256 id, string calldata donorName) external payable {
        Campaign storage c = campaigns[id];
        require(c.creator != address(0), "not found");
        require(c.status == Status.Active, "inactive");
        require(block.timestamp < c.deadline, "ended");
        require(msg.value > 0, "no value");

        c.amountRaised += msg.value;
        c.donorCount += 1;
        donorsOf[id].push(DonorInfo({
            addr: msg.sender,
            amount: msg.value,
            name: donorName,
            time: uint64(block.timestamp)
        }));

        donatedAmount[id][msg.sender] += msg.value;
        if (donatedAmount[id][msg.sender] > c.topDonation) {
            c.topDonation = donatedAmount[id][msg.sender];
            c.topDonor = msg.sender;
        }
        c.recentDonor = msg.sender;

        if (c.amountRaised >= c.goal) {
            c.status = Status.Completed;
            emit CampaignStatusChanged(id, c.status);
        }

        emit DonationReceived(id, msg.sender, msg.value, donorName);
    }

    modifier onlyCreator(uint256 id) {
        require(campaigns[id].creator == msg.sender, "not creator");
        _;
    }

    function cancelCampaign(uint256 id) external onlyCreator(id) {
        Campaign storage c = campaigns[id];
        require(c.status == Status.Active || c.status == Status.Suspended, "bad status");
        c.status = Status.Cancelled;
        emit CampaignStatusChanged(id, c.status);
    }

    function suspendCampaign(uint256 id) external onlyCreator(id) {
        Campaign storage c = campaigns[id];
        require(c.status == Status.Active, "bad status");
        c.status = Status.Suspended;
        emit CampaignStatusChanged(id, c.status);
    }

    function resumeCampaign(uint256 id) external onlyCreator(id) {
        Campaign storage c = campaigns[id];
        require(c.status == Status.Suspended, "bad status");
        c.status = Status.Active;
        emit CampaignStatusChanged(id, c.status);
    }

    function extendDeadline(uint256 id, uint64 newDeadline) external onlyCreator(id) {
        Campaign storage c = campaigns[id];
        require(c.status == Status.Active || c.status == Status.Suspended, "bad status");
        require(newDeadline > c.deadline && newDeadline > block.timestamp, "bad deadline");
        c.deadline = newDeadline;
        emit DeadlineExtended(id, newDeadline);
    }

    function withdrawFunds(uint256 id) external onlyCreator(id) {
        Campaign storage c = campaigns[id];
        require(c.status == Status.Completed, "not completed");
        uint256 bal = c.amountRaised;
        require(bal > 0, "empty");
        c.amountRaised = 0;
        (bool ok, ) = c.creator.call{value: bal}("");
        require(ok, "transfer fail");
        emit FundsWithdrawn(id, c.creator, bal);
    }

    function claimRefund(uint256 id) external {
        Campaign storage c = campaigns[id];
        require(c.creator != address(0), "not found");
        uint256 contributed = donatedAmount[id][msg.sender];
        require(contributed > 0, "no donation");
        require(!refunded[id][msg.sender], "claimed");

        bool eligible = false;
        if (c.status == Status.Cancelled && c.refundIfCancelled) eligible = true;
        if (block.timestamp >= c.deadline && c.amountRaised < c.goal && c.refundIfGoalNotMet) eligible = true;
        require(eligible, "not eligible");

        refunded[id][msg.sender] = true;
        (bool ok, ) = payable(msg.sender).call{value: contributed}("");
        require(ok, "refund fail");
        emit Refunded(id, msg.sender, contributed);
    }

    function getCampaign(uint256 id) external view returns (Campaign memory) {
        return campaigns[id];
    }

    function getAllCampaigns(uint256 cursor, uint256 size) external view returns (Campaign[] memory items, uint256 nextCursor) {
        uint256 total = nextId;
        if (cursor == 0) cursor = 1;
        uint256 end = cursor + size;
        if (end > total + 1) end = total + 1;
        uint256 count = end > cursor ? end - cursor : 0;
        items = new Campaign[](count);
        for (uint256 i = 0; i < count; i++) {
            items[i] = campaigns[cursor + i];
        }
        nextCursor = end <= total ? end : 0;
    }

    function getDonorCount(uint256 id) external view returns (uint256) {
        return donorsOf[id].length;
    }

    function getDonors(uint256 id, uint256 from, uint256 size) external view returns (DonorInfo[] memory items) {
        DonorInfo[] storage list = donorsOf[id];
        uint256 end = from + size;
        if (end > list.length) end = list.length;
        uint256 count = end > from ? end - from : 0;
        items = new DonorInfo[](count);
        for (uint256 i = 0; i < count; i++) {
            items[i] = list[from + i];
        }
    }

    // ===== ADMIN FUNCTIONS =====
    
    /**
     * @dev Add a new admin
     */
    function addAdmin(address admin) external onlyOwner {
        require(admin != address(0), "invalid address");
        require(!admins[admin], "already admin");
        admins[admin] = true;
        emit AdminAdded(admin);
    }
    
    /**
     * @dev Remove an admin
     */
    function removeAdmin(address admin) external onlyOwner {
        require(admins[admin], "not admin");
        require(admin != owner, "cannot remove owner");
        admins[admin] = false;
        emit AdminRemoved(admin);
    }
    
    /**
     * @dev Transfer ownership
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "invalid address");
        require(newOwner != owner, "same owner");
        
        address previousOwner = owner;
        owner = newOwner;
        admins[newOwner] = true;
        
        emit OwnershipTransferred(previousOwner, newOwner);
    }
    
    /**
     * @dev Pause the contract
     */
    function pauseContract() external onlyAdmin {
        require(!paused, "already paused");
        paused = true;
        emit ContractPaused(msg.sender);
    }
    
    /**
     * @dev Unpause the contract
     */
    function unpauseContract() external onlyAdmin {
        require(paused, "not paused");
        paused = false;
        emit ContractUnpaused(msg.sender);
    }

    // ===== CRUD FUNCTIONS =====
    
    /**
     * @dev Update campaign title (Admin or Creator only)
     */
    function updateCampaignTitle(uint256 id, string calldata newTitle) external campaignExists(id) {
        require(
            msg.sender == campaigns[id].creator || admins[msg.sender] || msg.sender == owner,
            "not authorized"
        );
        require(bytes(newTitle).length > 0, "empty title");
        
        campaigns[id].title = newTitle;
        emit CampaignUpdated(id, msg.sender, "title");
    }
    
    /**
     * @dev Update campaign story (Admin or Creator only)
     */
    function updateCampaignStory(uint256 id, string calldata newStory) external campaignExists(id) {
        require(
            msg.sender == campaigns[id].creator || admins[msg.sender] || msg.sender == owner,
            "not authorized"
        );
        require(bytes(newStory).length > 0, "empty story");
        
        campaigns[id].story = newStory;
        emit CampaignUpdated(id, msg.sender, "story");
    }
    
    /**
     * @dev Update campaign image (Admin or Creator only)
     */
    function updateCampaignImage(uint256 id, string calldata newImage) external campaignExists(id) {
        require(
            msg.sender == campaigns[id].creator || admins[msg.sender] || msg.sender == owner,
            "not authorized"
        );
        
        campaigns[id].image = newImage;
        emit CampaignUpdated(id, msg.sender, "image");
    }
    
    /**
     * @dev Soft delete a campaign (Admin only)
     * Marks campaign as deleted but preserves data for recovery
     */
    function deleteCampaign(uint256 id) external onlyAdmin campaignExists(id) {
        require(!campaigns[id].isDeleted, "already deleted");
        
        campaigns[id].isDeleted = true;
        campaigns[id].status = Status.Deleted;
        campaignDeleted[id] = true;
        deletedCampaigns.push(id);
        
        emit CampaignDeleted(id, msg.sender);
    }
    
    /**
     * @dev Restore a deleted campaign (Admin only)
     */
    function restoreCampaign(uint256 id) external onlyAdmin {
        require(id > 0 && id <= nextId, "campaign not found");
        require(campaigns[id].isDeleted, "not deleted");
        
        campaigns[id].isDeleted = false;
        campaigns[id].status = Status.Suspended; // Restore as suspended for review
        campaignDeleted[id] = false;
        
        // Remove from deleted campaigns array
        for (uint256 i = 0; i < deletedCampaigns.length; i++) {
            if (deletedCampaigns[i] == id) {
                deletedCampaigns[i] = deletedCampaigns[deletedCampaigns.length - 1];
                deletedCampaigns.pop();
                break;
            }
        }
        
        emit CampaignRestored(id, msg.sender);
    }
    
    /**
     * @dev Force delete multiple campaigns (Admin only)
     * Use with caution - this is for cleaning up test data
     */
    function bulkDeleteCampaigns(uint256[] calldata campaignIds) external onlyAdmin {
        require(campaignIds.length > 0, "no campaigns");
        require(campaignIds.length <= 50, "too many campaigns"); // Prevent gas issues
        
        for (uint256 i = 0; i < campaignIds.length; i++) {
            uint256 id = campaignIds[i];
            if (id > 0 && id <= nextId && !campaigns[id].isDeleted) {
                campaigns[id].isDeleted = true;
                campaigns[id].status = Status.Deleted;
                campaignDeleted[id] = true;
                deletedCampaigns.push(id);
                emit CampaignDeleted(id, msg.sender);
            }
        }
    }
    
    /**
     * @dev Admin force change campaign status
     */
    function adminSetCampaignStatus(uint256 id, Status newStatus) external onlyAdmin campaignExists(id) {
        require(newStatus != Status.Deleted, "use deleteCampaign");
        
        campaigns[id].status = newStatus;
        emit CampaignStatusChanged(id, newStatus);
    }

    // ===== VIEW FUNCTIONS =====
    
    /**
     * @dev Get active campaigns only (excludes deleted)
     */
    function getActiveCampaigns(uint256 cursor, uint256 size) external view returns (Campaign[] memory items, uint256 nextCursor) {
        uint256 total = nextId;
        if (cursor == 0) cursor = 1;
        
        // Count non-deleted campaigns
        Campaign[] memory temp = new Campaign[](size);
        uint256 count = 0;
        uint256 current = cursor;
        
        while (count < size && current <= total) {
            if (!campaigns[current].isDeleted) {
                temp[count] = campaigns[current];
                count++;
            }
            current++;
        }
        
        // Create properly sized array
        items = new Campaign[](count);
        for (uint256 i = 0; i < count; i++) {
            items[i] = temp[i];
        }
        
        nextCursor = current <= total ? current : 0;
    }
    
    /**
     * @dev Get deleted campaigns (Admin only)
     */
    function getDeletedCampaigns() external view onlyAdmin returns (uint256[] memory) {
        return deletedCampaigns;
    }
    
    /**
     * @dev Get contract stats
     */
    function getContractStats() external view returns (
        uint256 totalCampaigns,
        uint256 activeCampaigns,
        uint256 deletedCampaignsCount,
        bool contractPaused
    ) {
        totalCampaigns = nextId;
        deletedCampaignsCount = deletedCampaigns.length;
        activeCampaigns = totalCampaigns - deletedCampaignsCount;
        contractPaused = paused;
    }

    /**
     * @dev Check if address is admin
     */
    function isAdmin(address addr) external view returns (bool) {
        return admins[addr] || addr == owner;
    }
}
