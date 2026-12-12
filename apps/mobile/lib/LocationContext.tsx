import React, { createContext, useState, useContext } from "react";

type LocationContextType = {
  address: string;
  setAddress: (address: string) => void;
};

const LocationContext = createContext<LocationContextType>({
  address: "",
  setAddress: () => {},
});

export const LocationProvider = ({ children }: { children: React.ReactNode }) => {
  const [address, setAddress] = useState("Select Delivery Location");

  return (
    <LocationContext.Provider value={{ address, setAddress }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => useContext(LocationContext);