#!/usr/bin/env python3
"""
DTA to CSV Converter for Rwanda DHS 2020 Data
Converts Stata .DTA files to CSV format for Node.js processing
"""

import pandas as pd
import os
import sys
from pathlib import Path

def convert_dta_to_csv(datasets_path, year_folder=None):
    """Convert all DTA files to CSV format"""
    
    if year_folder:
        # Handle specific year folder (e.g., "Microdata 2019-2020")
        dta_files = {}
        source_path = Path(datasets_path) / year_folder
        
        # Detect DTA files in the folder
        for dta_file in source_path.glob("*.DTA"):
            filename = dta_file.name
            if "BR" in filename:
                dta_files[filename] = 'Birth_2019-2020.csv'
            elif "CR" in filename:
                dta_files[filename] = 'Couples_2019-2020.csv'
            elif "HR" in filename:
                dta_files[filename] = 'Household_2019-2020.csv'
            elif "IR" in filename:
                dta_files[filename] = 'Woman_2019-2020.csv'
            elif "KR" in filename:
                dta_files[filename] = 'Child_2019-2020.csv'
            elif "MR" in filename:
                dta_files[filename] = 'Male_2019-2020.csv'
            elif "PR" in filename:
                dta_files[filename] = 'Person_2019-2020.csv'
            elif "FW" in filename:
                dta_files[filename] = 'FemaleWorker_2019-2020.csv'
                
        output_dir = Path(datasets_path) / "Demographic and Health Survey 2019-2020_CSV"
        source_folder = source_path
    else:
        # Original 2020 mapping
        dta_files = {
            'RWBR70FL.DTA': 'Birth_2020.csv',
            'RWCR70FL.DTA': 'Couples_2020.csv',  
            'RWHR70FL.DTA': 'Household_2020.csv',
            'RWIR70FL.DTA': 'Woman_2020.csv',
            'RWKR70FL.DTA': 'Child_2020.csv',
            'RWMR70FL.DTA': 'Male_2020.csv',
            'RWPR70FL.DTA': 'Person_2020.csv'
        }
        output_dir = Path(datasets_path) / "Demographic and Health Survey 2020_CSV"
        source_folder = Path(datasets_path)
    
    # Create output directory
    output_dir.mkdir(exist_ok=True)
    
    year_label = year_folder if year_folder else "2020"
    print(f"🇷🇼 Converting Rwanda DHS {year_label} DTA files to CSV...")
    print("=" * 60)
    
    converted_files = []
    
    for dta_file, csv_file in dta_files.items():
        dta_path = source_folder / dta_file
        csv_path = output_dir / csv_file
        
        if not dta_path.exists():
            print(f"❌ {dta_file} not found in {source_folder}")
            continue
            
        try:
            print(f"🔄 Converting {dta_file} -> {csv_file}")
            
            # Read DTA file
            df = pd.read_stata(dta_path, convert_categoricals=False)
            
            # Basic info
            print(f"   📊 Shape: {df.shape[0]:,} rows × {df.shape[1]} columns")
            
            # Sample key columns (first 5)
            key_cols = list(df.columns[:5])
            print(f"   📋 Key columns: {', '.join(key_cols)}")
            
            # Save as CSV
            df.to_csv(csv_path, index=False)
            file_size = csv_path.stat().st_size / (1024*1024)  # MB
            print(f"   ✅ Saved: {file_size:.1f} MB")
            
            converted_files.append({
                'original': dta_file,
                'converted': csv_file,
                'rows': df.shape[0],
                'columns': df.shape[1],
                'size_mb': file_size
            })
            
        except Exception as e:
            print(f"   ❌ Error: {str(e)}")
    
    print("\n📈 Conversion Summary:")
    print("=" * 30)
    total_size = 0
    total_rows = 0
    
    for file_info in converted_files:
        print(f"✅ {file_info['converted']}")
        print(f"   • {file_info['rows']:,} rows")
        print(f"   • {file_info['columns']} columns") 
        print(f"   • {file_info['size_mb']:.1f} MB")
        total_size += file_info['size_mb']
        total_rows += file_info['rows']
    
    print(f"\n🎯 TOTAL: {len(converted_files)} files, {total_rows:,} rows, {total_size:.1f} MB")
    
    return converted_files

if __name__ == "__main__":
    # Get datasets path and optional year folder
    if len(sys.argv) > 2:
        datasets_path = sys.argv[1]
        year_folder = sys.argv[2]
    elif len(sys.argv) > 1:
        datasets_path = sys.argv[1]
        year_folder = None
    else:
        datasets_path = "."
        year_folder = None
    
    # Convert files
    try:
        results = convert_dta_to_csv(datasets_path, year_folder)
        print(f"\n🏆 SUCCESS: Converted {len(results)} DTA files to CSV!")
        
        if year_folder:
            print(f"\n🚀 {year_folder} data is now ready for analysis!")
        else:
            print("\n🚀 Next steps:")
        print("1. Update your Node.js importer to use the new CSV files")
        print("2. Compare across multiple time periods")
        print("3. Generate comprehensive trend analysis!")
        
    except ImportError:
        print("❌ Error: pandas not installed")
        print("📦 Install with: pip install pandas")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)